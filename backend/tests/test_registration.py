
import os
import secrets
import pytest

from uuid import uuid4
from sqlalchemy import text
from argon2 import PasswordHasher

from secureops import create_app
from secureops.config import get_database_url
from secureops.extensions import db


pytestmark = pytest.mark.skipif(
    os.getenv("SECUREOPS_RUN_PG_TESTS") != "1",
    reason="PostgreSQL integration tests are disabled."
)


@pytest.fixture
def payload():

    return {
        "name": "Automated Test User",
        "email": f"test-{uuid4().hex}@example.com",
        "password": secrets.token_urlsafe(24)
    }


@pytest.fixture
def client(payload):

    url = get_database_url().set(
        database="secureops_test"
    )

    if url.host not in ("127.0.0.1", "localhost"):
        raise RuntimeError("Tests require local PostgreSQL.")

    app = create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": url
    })

    yield app.test_client()

    with app.app_context():

        db.session.execute(
            text("DELETE FROM users WHERE email = :email"),
            {"email": payload["email"]}
        )

        db.session.commit()


def test_successful_registration(client, payload):

    response = client.post(
        "/api/auth/register",
        json=payload
    )

    assert response.status_code == 201

    user = response.get_json()["user"]

    assert user["email"] == payload["email"]

    assert "password_hash" not in user

    # Verify the stored password hash
    with client.application.app_context():

        password_hash = db.session.execute(
            text("""
                SELECT password_hash
                FROM users
                WHERE email = :email
            """),
            {"email": payload["email"]}
        ).scalar_one()

        assert password_hash != payload["password"]

        assert password_hash.startswith("$argon2id$")

        assert PasswordHasher().verify(
            password_hash,
            payload["password"]
        )


def test_duplicate_registration(client, payload):

    first = client.post(
        "/api/auth/register",
        json=payload
    )

    assert first.status_code == 201

    second = client.post(
        "/api/auth/register",
        json=payload
    )

    assert second.status_code == 409


@pytest.mark.parametrize("invalid_data", [
    {"name": ""},
    {"email": "invalid-email"},
    {"password": "123"}
])
def test_invalid_registration(client, payload, invalid_data):

    payload.update(invalid_data)

    response = client.post(
        "/api/auth/register",
        json=payload
    )

    assert response.status_code == 400


def test_invalid_json(client):

    response = client.post(
        "/api/auth/register",
        json=[]
    )

    assert response.status_code == 400
