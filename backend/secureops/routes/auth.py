from flask import Blueprint, request, jsonify, current_app

from flask_jwt_extended import (
    set_access_cookies,
    set_refresh_cookies,
    unset_jwt_cookies,
    jwt_required,
    get_jwt,
    get_jwt_identity
)

from sqlalchemy.exc import SQLAlchemyError

from ..services.auth_service import (
    register_user,
    RegistrationError,
    login_user,
    LoginError
)

from ..services.session_service import (
    start_session,
    refresh_session,
    close_session,
    SessionError
)

from ..repositories.user_repository import get_user_by_id


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/auth"
)


# Prevent caching of authentication responses

@auth_bp.after_request
def prevent_auth_caching(response):

    response.headers["Cache-Control"] = "no-store"

    return response


# User Registration API

@auth_bp.post("/register")
def register():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "error": "A valid JSON request is required."
        }), 400

    try:

        user = register_user(data)

        return jsonify({
            "message": "Account created successfully.",
            "user": user
        }), 201

    except RegistrationError as error:

        return jsonify({
            "error": str(error)
        }), error.status_code

    except SQLAlchemyError:

        current_app.logger.warning(
            "Registration database operation failed"
        )

        return jsonify({
            "error": "Registration is temporarily unavailable."
        }), 503


# User Login API

@auth_bp.post("/login")
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify({
            "error": "A valid JSON request is required."
        }), 400

    try:

        user = login_user(data)

        # Create authentication session and tokens

        access_token, refresh_token = start_session(
            user["id"]
        )

        response = jsonify({
            "message": "Login successful.",
            "user": user
        })

        # Store both tokens in HttpOnly cookies

        set_access_cookies(
            response,
            access_token
        )

        set_refresh_cookies(
            response,
            refresh_token
        )

        return response, 200

    except LoginError as error:

        return jsonify({
            "error": str(error)
        }), 401

    except SQLAlchemyError:

        current_app.logger.warning(
            "Login database operation failed"
        )

        return jsonify({
            "error": "Login is temporarily unavailable."
        }), 503


# Get Authenticated User API

@auth_bp.get("/me")
@jwt_required()
def me():

    try:

        user_id = int(get_jwt_identity())

    except (TypeError, ValueError):

        return jsonify({
            "error": "Invalid user identity."
        }), 401

    try:

        user = get_user_by_id(user_id)

        if user is None:

            return jsonify({
                "error": "User account is unavailable."
            }), 401

        return jsonify({
            "user": user
        }), 200

    except SQLAlchemyError:

        current_app.logger.warning(
            "User profile retrieval failed"
        )

        return jsonify({
            "error": "User profile is temporarily unavailable."
        }), 503


# Refresh Authentication Tokens API

@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():

    try:

        access_token, refresh_token = refresh_session(
            get_jwt()
        )

        response = jsonify({
            "message": "Session refreshed successfully."
        })

        set_access_cookies(
            response,
            access_token
        )

        set_refresh_cookies(
            response,
            refresh_token
        )

        return response, 200

    except SessionError as error:

        return jsonify({
            "error": str(error)
        }), 401

    except SQLAlchemyError:

        current_app.logger.warning(
            "Session refresh operation failed"
        )

        return jsonify({
            "error": "Session refresh is temporarily unavailable."
        }), 503


# User Logout API

@auth_bp.post("/logout")
@jwt_required(refresh=True)
def logout():

    try:

        # Revoke the authentication session

        close_session(get_jwt())

        response = jsonify({
            "message": "Logout successful."
        })

        # Remove authentication and CSRF cookies

        unset_jwt_cookies(response)

        return response, 200

    except SessionError as error:

        return jsonify({
            "error": str(error)
        }), 401

    except SQLAlchemyError:

        current_app.logger.warning(
            "Logout database operation failed"
        )

        return jsonify({
            "error": "Logout is temporarily unavailable."
        }), 503