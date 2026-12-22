import os

from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import URL


# Load environment variables

def load_environment():

    env_path = Path(__file__).resolve().parents[1] / ".env"

    load_dotenv(env_path)


# Database configuration

def get_database_url():

    load_environment()

    return URL.create(
        drivername="postgresql+psycopg",
        username=os.environ["POSTGRES_USER"],
        password=os.environ["POSTGRES_PASSWORD"],
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "5433")),
        database=os.environ["POSTGRES_DB"]
    )


# JWT configuration

def get_jwt_config():

    load_environment()

    secret_key = os.getenv("JWT_SECRET_KEY", "")

    if len(secret_key) < 64:

        raise RuntimeError(
            "A valid JWT_SECRET_KEY is required."
        )

    cookie_secure = os.getenv(
        "JWT_COOKIE_SECURE", "true"
    ).lower()

    if cookie_secure not in ("true", "false"):

        raise RuntimeError(
            "JWT_COOKIE_SECURE must be true or false."
        )

    return {
        "JWT_SECRET_KEY": secret_key,
        "JWT_COOKIE_SECURE": cookie_secure == "true"
    }