
from flask import Flask, jsonify
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from .config import get_database_url
from .extensions import db
from .routes.auth import auth_bp


def create_app(test_config=None):

    app = Flask(__name__)

    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    if test_config is None:
        app.config["SQLALCHEMY_DATABASE_URI"] = get_database_url()
    else:
        app.config.update(test_config)

    db.init_app(app)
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

            app.logger.warning("Database health check failed")

            return jsonify({
                "database": "disconnected",
                "status": "unhealthy"
            }), 503

    return app
