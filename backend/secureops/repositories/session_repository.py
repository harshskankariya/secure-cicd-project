from sqlalchemy import text

from ..extensions import db


# Create a new authentication session

def create_session(
    session_id,
    user_id,
    refresh_jti,
    expires_at
):

    query = text("""
        INSERT INTO auth_sessions (
            session_id,
            user_id,
            refresh_jti,
            expires_at
        )
        VALUES (
            :session_id,
            :user_id,
            :refresh_jti,
            :expires_at
        )
    """)

    db.session.execute(
        query,
        {
            "session_id": session_id,
            "user_id": user_id,
            "refresh_jti": refresh_jti,
            "expires_at": expires_at
        }
    )


# Retrieve an active authentication session

def get_active_session(session_id, user_id):

    query = text("""
        SELECT
            session_id,
            user_id,
            refresh_jti,
            expires_at
        FROM auth_sessions
        WHERE session_id = :session_id
        AND user_id = :user_id
        AND revoked_at IS NULL
        AND expires_at > CURRENT_TIMESTAMP
    """)

    result = db.session.execute(
        query,
        {
            "session_id": session_id,
            "user_id": user_id
        }
    )

    session = result.mappings().one_or_none()

    return dict(session) if session is not None else None


# Rotate the refresh token

def rotate_refresh_token(
    session_id,
    user_id,
    old_refresh_jti,
    new_refresh_jti
):

    query = text("""
        UPDATE auth_sessions
        SET
            refresh_jti = :new_refresh_jti,
            last_used_at = CURRENT_TIMESTAMP
        WHERE session_id = :session_id
        AND user_id = :user_id
        AND refresh_jti = :old_refresh_jti
        AND revoked_at IS NULL
        AND expires_at > CURRENT_TIMESTAMP
        RETURNING session_id
    """)

    result = db.session.execute(
        query,
        {
            "session_id": session_id,
            "user_id": user_id,
            "old_refresh_jti": old_refresh_jti,
            "new_refresh_jti": new_refresh_jti
        }
    )

    return result.scalar_one_or_none() is not None


# Revoke an authentication session

def revoke_session(session_id, user_id):

    query = text("""
        UPDATE auth_sessions
        SET revoked_at = CURRENT_TIMESTAMP
        WHERE session_id = :session_id
        AND user_id = :user_id
        AND revoked_at IS NULL
        AND expires_at > CURRENT_TIMESTAMP
        RETURNING session_id
    """)

    result = db.session.execute(
        query,
        {
            "session_id": session_id,
            "user_id": user_id
        }
    )

    return result.scalar_one_or_none() is not None