from datetime import datetime, timezone
from uuid import UUID, uuid4

from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    decode_token
)

from sqlalchemy.exc import SQLAlchemyError

from ..extensions import db

from ..repositories.session_repository import (
    create_session,
    get_active_session,
    rotate_refresh_token,
    revoke_session
)


# Custom session error

class SessionError(ValueError):
    pass


# Extract and validate JWT identifiers

def parse_session_claims(claims):

    try:

        session_id = UUID(str(claims["sid"]))
        user_id = int(str(claims["sub"]))
        jti = UUID(str(claims["jti"]))

        if not 1 <= user_id <= 9223372036854775807:
            raise ValueError("Invalid user ID.")

        return session_id, user_id, jti

    except (KeyError, ValueError, TypeError):

        raise SessionError(
            "Authentication session is invalid or expired."
        )


# Create a new login session

def start_session(user_id):

    session_id = uuid4()

    claims = {
        "sid": str(session_id)
    }

    access_token = create_access_token(
        identity=str(user_id),
        additional_claims=claims
    )

    refresh_token = create_refresh_token(
        identity=str(user_id),
        additional_claims=claims
    )

    refresh_claims = decode_token(refresh_token)

    refresh_jti = UUID(refresh_claims["jti"])

    expires_at = datetime.fromtimestamp(
        refresh_claims["exp"],
        tz=timezone.utc
    )

    try:

        create_session(
            session_id=session_id,
            user_id=user_id,
            refresh_jti=refresh_jti,
            expires_at=expires_at
        )

        db.session.commit()

        return access_token, refresh_token

    except SQLAlchemyError:

        db.session.rollback()
        raise


# Renew authentication tokens

def refresh_session(claims):

    session_id, user_id, old_jti = (
        parse_session_claims(claims)
    )

    try:

        session = get_active_session(
            session_id,
            user_id
        )

        if session is None:

            raise SessionError(
                "Authentication session is invalid or expired."
            )

        # Detect reuse of an old refresh token

        if str(session["refresh_jti"]) != str(old_jti):

            revoke_session(session_id, user_id)
            db.session.commit()

            raise SessionError(
                "Authentication session is invalid or expired."
            )

        # Calculate remaining session lifetime

        remaining = (
            session["expires_at"]
            - datetime.now(timezone.utc)
        )

        if remaining.total_seconds() <= 1:

            raise SessionError(
                "Authentication session is invalid or expired."
            )

        # Generate replacement tokens

        token_claims = {
            "sid": str(session_id)
        }

        access_token = create_access_token(
            identity=str(user_id),
            additional_claims=token_claims
        )

        refresh_token = create_refresh_token(
            identity=str(user_id),
            additional_claims=token_claims,
            expires_delta=remaining
        )

        refresh_claims = decode_token(refresh_token)

        new_jti = UUID(refresh_claims["jti"])

        # Replace the previous refresh token identifier

        rotated = rotate_refresh_token(
            session_id=session_id,
            user_id=user_id,
            old_refresh_jti=old_jti,
            new_refresh_jti=new_jti
        )

        if not rotated:

            revoke_session(session_id, user_id)
            db.session.commit()

            raise SessionError(
                "Authentication session is invalid or expired."
            )

        db.session.commit()

        return access_token, refresh_token

    except SQLAlchemyError:

        db.session.rollback()
        raise


# Check whether a JWT belongs to an invalid session

def is_token_revoked(claims):

    try:

        session_id, user_id, jti = (
            parse_session_claims(claims)
        )

    except SessionError:

        return True

    token_type = claims.get("type")

    if token_type not in ("access", "refresh"):
        return True

    try:

        session = get_active_session(
            session_id,
            user_id
        )

        if session is None:
            return True

        # Detect reuse of a rotated refresh token

        if token_type == "refresh":

            if str(session["refresh_jti"]) != str(jti):

                revoke_session(session_id, user_id)
                db.session.commit()

                return True

        return False

    except SQLAlchemyError:

        db.session.rollback()
        raise


# Close an authentication session

def close_session(claims):

    session_id, user_id, _ = (
        parse_session_claims(claims)
    )

    try:

        revoke_session(session_id, user_id)

        db.session.commit()

    except SQLAlchemyError:

        db.session.rollback()
        raise