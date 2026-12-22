from flask import Blueprint, request, jsonify, current_app

from flask_jwt_extended import (
    create_access_token,
    set_access_cookies,
    jwt_required,
    get_jwt_identity
)

from sqlalchemy.exc import SQLAlchemyError

from ..services.auth_service import (
    register_user,
    RegistrationError,
    login_user,
    LoginError
)

from ..repositories.user_repository import get_user_by_id


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/auth"
)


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

        # Generate JWT access token

        access_token = create_access_token(
            identity=str(user["id"])
        )

        # Create HTTP response

        response = jsonify({
            "message": "Login successful.",
            "user": user
        })

        # Store JWT in HttpOnly cookie

        set_access_cookies(
            response,
            access_token
        )

        response.headers["Cache-Control"] = "no-store"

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

    # Retrieve user ID from JWT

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

        response = jsonify({
            "user": user
        })

        response.headers["Cache-Control"] = "no-store"

        return response, 200

    except SQLAlchemyError:

        current_app.logger.warning(
            "User profile retrieval failed"
        )

        return jsonify({
            "error": "User profile is temporarily unavailable."
        }), 503