import os
import secrets
import pytest

from uuid import uuid4
from sqlalchemy import text

from secureops import create_app
from secureops.config import get_database_url
from secureops.extensions import db


pytestmark = pytest.mark.skipif(
    os.getenv("SECUREOPS_RUN_PG_TESTS") != "1",
    reason="PostgreSQL integration tests are disabled."
)


# Create an isolated test account

@pytest.fixture
def registered_account():

    payload = {
        "name": "Automated Login Test User",
        "email": f"login-test-{uuid4().hex}@example.com",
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

        response = client.post(
            "/api/auth/register",
            json=payload
        )

        assert response.status_code == 201

        yield client, payload

    finally:

        # Remove the temporary test account

        with app.app_context():

            db.session.execute(
                text("""
                    DELETE FROM users
                    WHERE email = :email
                """),
                {"email": payload["email"]}
            )

            db.session.commit()


# Test 1: Successful login

def test_successful_login(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json={
            "email": payload["email"],
            "password": payload["password"]
        }
    )

    assert response.status_code == 200

    data = response.get_json()

    assert data["message"] == "Login successful."
    assert data["user"]["email"] == payload["email"]
    assert "password_hash" not in data["user"]
    assert "password" not in data["user"]


# Test 2: Incorrect password

def test_incorrect_password(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json={
            "email": payload["email"],
            "password": "IncorrectPassword2026!"
        }
    )

    assert response.status_code == 401

    assert response.get_json() == {
        "error": "Invalid email or password."
    }


# Test 3: Nonexistent account

def test_nonexistent_account(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json={
            "email": f"unknown-{uuid4().hex}@example.com",
            "password": payload["password"]
        }
    )

    assert response.status_code == 401

    assert response.get_json() == {
        "error": "Invalid email or password."
    }


# Test 4: Uppercase email

def test_uppercase_email(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json={
            "email": payload["email"].upper(),
            "password": payload["password"]
        }
    )

    assert response.status_code == 200


# Test 5: Missing password

def test_missing_password(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json={
            "email": payload["email"]
        }
    )

    assert response.status_code == 401


# Test 6: Invalid JSON structure

def test_invalid_login_json(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json=[]
    )

    assert response.status_code == 400
# Test 7: Access protected profile after login

def test_authenticated_profile(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json={
            "email": payload["email"],
            "password": payload["password"]
        }
    )

    assert response.status_code == 200

    cookie = client.get_cookie(
        "access_token_cookie",
        path="/api/"
    )

    assert cookie is not None
    assert cookie.http_only is True

    response = client.get("/api/auth/me")

    assert response.status_code == 200

    assert response.get_json()["user"]["email"] == (
        payload["email"]
    )


# Test 8: Access protected profile without login

def test_unauthenticated_profile(registered_account):

    client, payload = registered_account

    response = client.get("/api/auth/me")

    assert response.status_code == 401


# Test 9: Reject a tampered JWT

def test_tampered_token(registered_account):

    client, payload = registered_account

    response = client.post(
        "/api/auth/login",
        json={
            "email": payload["email"],
            "password": payload["password"]
        }
    )

    assert response.status_code == 200

    cookie = client.get_cookie(
        "access_token_cookie",
        path="/api/"
    )

    assert cookie is not None

    header, body, signature = cookie.value.split(".")

    replacement = "A" if signature[0] != "A" else "B"

    modified_signature = replacement + signature[1:]

    tampered_token = (
        f"{header}.{body}.{modified_signature}"
    )

    client.set_cookie(
        "access_token_cookie",
        tampered_token,
        path="/api/"
    )

    response = client.get("/api/auth/me")

    assert response.status_code in (401, 422)