
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy.exc import SQLAlchemyError

from ..services.auth_service import (
    register_user,
    RegistrationError
)


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/auth"
)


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
