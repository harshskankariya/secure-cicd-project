import secrets

from datetime import timedelta
from flask import Flask, jsonify
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from .config import get_database_url, get_jwt_config
from .extensions import db, jwt
from .routes.auth import auth_bp


def create_app(test_config=None):

    app = Flask(__name__)

    # Database configuration

    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # JWT configuration

    app.config.update(
        JWT_ALGORITHM="HS256",
        JWT_TOKEN_LOCATION=["cookies"],
        JWT_ACCESS_TOKEN_EXPIRES=timedelta(minutes=15),
        JWT_REFRESH_TOKEN_EXPIRES=timedelta(days=7),
        JWT_COOKIE_SAMESITE="Lax",
        JWT_COOKIE_CSRF_PROTECT=True,
        JWT_ACCESS_COOKIE_PATH="/api/",
        JWT_REFRESH_COOKIE_PATH="/api/auth/",
        JWT_SESSION_COOKIE=True
    )

    # Development configuration

    if test_config is None:

        app.config["SQLALCHEMY_DATABASE_URI"] = (
            get_database_url()
        )

        app.config.update(get_jwt_config())

    # Testing configuration

    else:

        app.config.update(
            JWT_SECRET_KEY=secrets.token_hex(32),
            JWT_COOKIE_SECURE=False
        )

        app.config.update(test_config)

    # Initialize extensions

    db.init_app(app)
    jwt.init_app(app)

    # Register blueprints

    app.register_blueprint(auth_bp)

    # Backend health check

    @app.get("/api/health")
    def health():

        return jsonify({
            "application": "SecureOps",
            "service": "Backend API",
            "status": "healthy"
        }), 200

    # Database health check

    @app.get("/api/health/database")
    def database_health():

        try:

            with db.engine.connect() as connection:

                connection.execute(text("SELECT 1"))

            return jsonify({
                "database": "connected",
                "status": "healthy"
            }), 200

        except SQLAlchemyError:

            app.logger.warning(
                "Database health check failed"
            )

            return jsonify({
                "database": "disconnected",
                "status": "unhealthy"
            }), 503

    return app