
from sqlalchemy import text

from ..extensions import db


def create_user(name, email, password_hash):

    query = text("""
        INSERT INTO users (name, email, password_hash)
        VALUES (:name, :email, :password_hash)
        RETURNING id, name, email, created_at, updated_at
    """)

    result = db.session.execute(
        query,
        {
            "name": name,
            "email": email,
            "password_hash": password_hash
        }
    )

    return dict(result.mappings().one())


def get_user_by_email(email):

    query = text("""
        SELECT id, name, email, created_at, updated_at
        FROM users
        WHERE email = :email
    """)

    result = db.session.execute(
        query,
        {"email": email}
    )

    user = result.mappings().one_or_none()

    return dict(user) if user is not None else None
def get_user_credentials_by_email(email):

    query = text("""
        SELECT id, name, email, password_hash
        FROM users
        WHERE email = :email
    """)

    result = db.session.execute(
        query,
        {"email": email}
    )

    user = result.mappings().one_or_none()

    return dict(user) if user is not None else None
def get_user_by_id(user_id):

    query = text("""
        SELECT id, name, email
        FROM users
        WHERE id = :user_id
    """)

    result = db.session.execute(
        query,
        {"user_id": user_id}
    )

    user = result.mappings().one_or_none()

    return dict(user) if user is not None else None