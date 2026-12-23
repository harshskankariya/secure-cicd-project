import os
import secrets
import pytest

from datetime import timedelta
from uuid import UUID, uuid4

from sqlalchemy import text

from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    decode_token
)

from secureops import create_app
from secureops.config import get_database_url
from secureops.extensions import db


pytestmark = pytest.mark.skipif(
    os.getenv("SECUREOPS_RUN_PG_TESTS") != "1",
    reason="PostgreSQL integration tests are disabled."
)


# Create and authenticate a temporary test user

@pytest.fixture
def authenticated_session():

    payload = {
        "name": "Session Test User",
        "email": f"session-test-{uuid4().hex}@example.com",
        "password": secrets.token_urlsafe(24)
    }

    url = get_database_url().set(
        database="secureops_test"
    )

    if url.host not in ("127.0.0.1", "localhost"):

        raise RuntimeError(
            "Tests require local PostgreSQL."
        )

    app = create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": url
    })

    client = app.test_client()

    try:

        registration = client.post(
            "/api/auth/register",
            json=payload
        )

        assert registration.status_code == 201

        login = client.post(
            "/api/auth/login",
            json={
                "email": payload["email"],
                "password": payload["password"]
            }
        )

        assert login.status_code == 200

        user = login.get_json()["user"]

        yield client, user

    finally:

        with app.app_context():

            db.session.execute(
                text("""
                    DELETE FROM users
                    WHERE email = :email
                """),
                {"email": payload["email"]}
            )

            db.session.commit()


# Helper function to retrieve cookie values

def get_cookie_value(client, name, path="/"):

    cookie = client.get_cookie(
        name,
        path=path
    )

    assert cookie is not None

    return cookie.value


# Helper function for refresh CSRF headers

def refresh_headers(client):

    csrf_token = get_cookie_value(
        client,
        "csrf_refresh_token"
    )

    return {
        "X-CSRF-TOKEN": csrf_token
    }


# Test 1: Login creates an authentication session

def test_login_creates_session(authenticated_session):

    client, user = authenticated_session

    access_cookie = client.get_cookie(
        "access_token_cookie",
        path="/api/"
    )

    refresh_cookie = client.get_cookie(
        "refresh_token_cookie",
        path="/api/auth/"
    )

    assert access_cookie is not None
    assert refresh_cookie is not None

    assert access_cookie.http_only is True
    assert refresh_cookie.http_only is True

    with client.application.app_context():

        access_claims = decode_token(
            access_cookie.value
        )

        refresh_claims = decode_token(
            refresh_cookie.value
        )

        assert access_claims["sid"] == refresh_claims["sid"]

        session = db.session.execute(
            text("""
                SELECT user_id, refresh_jti, revoked_at
                FROM auth_sessions
                WHERE session_id = :session_id
            """),
            {
                "session_id": UUID(refresh_claims["sid"])
            }
        ).mappings().one()

        assert session["user_id"] == user["id"]

        assert str(session["refresh_jti"]) == (
            refresh_claims["jti"]
        )

        assert session["revoked_at"] is None


# Test 2: Refresh rotates both tokens

def test_refresh_token_rotation(authenticated_session):

    client, user = authenticated_session

    old_access = get_cookie_value(
        client,
        "access_token_cookie",
        "/api/"
    )

    old_refresh = get_cookie_value(
        client,
        "refresh_token_cookie",
        "/api/auth/"
    )

    response = client.post(
        "/api/auth/refresh",
        headers=refresh_headers(client)
    )

    assert response.status_code == 200

    new_access = get_cookie_value(
        client,
        "access_token_cookie",
        "/api/"
    )

    new_refresh = get_cookie_value(
        client,
        "refresh_token_cookie",
        "/api/auth/"
    )

    assert new_access != old_access
    assert new_refresh != old_refresh

    with client.application.app_context():

        old_claims = decode_token(old_refresh)
        new_claims = decode_token(new_refresh)

        assert old_claims["sid"] == new_claims["sid"]
        assert old_claims["jti"] != new_claims["jti"]

        assert new_claims["exp"] <= old_claims["exp"]

    profile = client.get("/api/auth/me")

    assert profile.status_code == 200


# Tests 3 and 4: Missing and incorrect CSRF tokens

@pytest.mark.parametrize(
    "headers",
    [
        {},
        {"X-CSRF-TOKEN": "incorrect-token"}
    ]
)

def test_refresh_requires_csrf(
    authenticated_session,
    headers
):

    client, user = authenticated_session

    response = client.post(
        "/api/auth/refresh",
        headers=headers
    )

    assert response.status_code == 401


# Test 5: Reject reuse of an old refresh token

def test_refresh_token_reuse(authenticated_session):

    client, user = authenticated_session

    old_refresh = get_cookie_value(
        client,
        "refresh_token_cookie",
        "/api/auth/"
    )

    old_headers = refresh_headers(client)

    response = client.post(
        "/api/auth/refresh",
        headers=old_headers
    )

    assert response.status_code == 200

    new_refresh = get_cookie_value(
        client,
        "refresh_token_cookie",
        "/api/auth/"
    )

    new_headers = refresh_headers(client)

    # Attempt to reuse the old refresh token

    client.set_cookie(
        "refresh_token_cookie",
        old_refresh,
        path="/api/auth/"
    )

    response = client.post(
        "/api/auth/refresh",
        headers=old_headers
    )

    assert response.status_code == 401

    # Access token must also be rejected

    profile = client.get("/api/auth/me")

    assert profile.status_code == 401

    # Even the newer refresh token is now invalid

    client.set_cookie(
        "refresh_token_cookie",
        new_refresh,
        path="/api/auth/"
    )

    response = client.post(
        "/api/auth/refresh",
        headers=new_headers
    )

    assert response.status_code == 401


# Test 6: Logout revokes the complete session

def test_logout_revokes_session(authenticated_session):

    client, user = authenticated_session

    access_token = get_cookie_value(
        client,
        "access_token_cookie",
        "/api/"
    )

    refresh_token = get_cookie_value(
        client,
        "refresh_token_cookie",
        "/api/auth/"
    )

    headers = refresh_headers(client)

    response = client.post(
        "/api/auth/logout",
        headers=headers
    )

    assert response.status_code == 200

    assert client.get_cookie(
        "access_token_cookie",
        path="/api/"
    ) is None

    assert client.get_cookie(
        "refresh_token_cookie",
        path="/api/auth/"
    ) is None

    assert client.get_cookie(
        "csrf_access_token"
    ) is None

    assert client.get_cookie(
        "csrf_refresh_token"
    ) is None

    # Simulate reuse of previously issued tokens

    client.set_cookie(
        "access_token_cookie",
        access_token,
        path="/api/"
    )

    client.set_cookie(
        "refresh_token_cookie",
        refresh_token,
        path="/api/auth/"
    )

    profile = client.get("/api/auth/me")

    assert profile.status_code == 401

    response = client.post(
        "/api/auth/refresh",
        headers=headers
    )

    assert response.status_code == 401


# Test 7: Logout requires CSRF protection

def test_logout_requires_csrf(authenticated_session):

    client, user = authenticated_session

    response = client.post("/api/auth/logout")

    assert response.status_code == 401

    profile = client.get("/api/auth/me")

    assert profile.status_code == 200


# Test 8: Renew an expired access token

def test_expired_access_token(authenticated_session):

    client, user = authenticated_session

    access_token = get_cookie_value(
        client,
        "access_token_cookie",
        "/api/"
    )

    with client.application.app_context():

        claims = decode_token(access_token)

        expired_token = create_access_token(
            identity=str(user["id"]),
            additional_claims={
                "sid": claims["sid"]
            },
            expires_delta=timedelta(seconds=-5)
        )

    client.set_cookie(
        "access_token_cookie",
        expired_token,
        path="/api/"
    )

    response = client.get("/api/auth/me")

    assert response.status_code == 401
    assert response.get_json()["code"] == "token_expired"

    response = client.post(
        "/api/auth/refresh",
        headers=refresh_headers(client)
    )

    assert response.status_code == 200

    profile = client.get("/api/auth/me")

    assert profile.status_code == 200


# Test 9: Reject an expired refresh token

def test_expired_refresh_token(authenticated_session):

    client, user = authenticated_session

    refresh_token = get_cookie_value(
        client,
        "refresh_token_cookie",
        "/api/auth/"
    )

    with client.application.app_context():

        claims = decode_token(refresh_token)

        expired_token = create_refresh_token(
            identity=str(user["id"]),
            additional_claims={
                "sid": claims["sid"]
            },
            expires_delta=timedelta(seconds=-5)
        )

        expired_claims = decode_token(
            expired_token,
            allow_expired=True
        )

    client.set_cookie(
        "refresh_token_cookie",
        expired_token,
        path="/api/auth/"
    )

    response = client.post(
        "/api/auth/refresh",
        headers={
            "X-CSRF-TOKEN": expired_claims["csrf"]
        }
    )

    assert response.status_code == 401
    assert response.get_json()["code"] == "token_expired"


# Test 10: Reject an expired database session

def test_expired_database_session(authenticated_session):

    client, user = authenticated_session

    access_token = get_cookie_value(
        client,
        "access_token_cookie",
        "/api/"
    )

    with client.application.app_context():

        claims = decode_token(access_token)

        db.session.execute(
            text("""
                UPDATE auth_sessions
                SET
                    created_at =
                        CURRENT_TIMESTAMP - INTERVAL '2 days',
                    expires_at =
                        CURRENT_TIMESTAMP - INTERVAL '1 day'
                WHERE session_id = :session_id
            """),
            {
                "session_id": UUID(claims["sid"])
            }
        )

        db.session.commit()

    response = client.get("/api/auth/me")

    assert response.status_code == 401

    response = client.post(
        "/api/auth/refresh",
        headers=refresh_headers(client)
    )

    assert response.status_code == 401