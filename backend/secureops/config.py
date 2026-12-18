
import os

from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import URL


def get_database_url():

    env_path = Path(__file__).resolve().parents[1] / ".env"

    load_dotenv(env_path)

    return URL.create(
        drivername="postgresql+psycopg",
        username=os.environ["POSTGRES_USER"],
        password=os.environ["POSTGRES_PASSWORD"],
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "5433")),
        database=os.environ["POSTGRES_DB"]
    )
