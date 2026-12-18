
from argon2 import PasswordHasher
from email_validator import validate_email, EmailNotValidError
from psycopg.errors import UniqueViolation
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from ..extensions import db
from ..repositories.user_repository import create_user


password_hasher = PasswordHasher(
    time_cost=2,
    memory_cost=19456,
    parallelism=1
)


class RegistrationError(ValueError):

    def __init__(self, message, status_code=400):

        super().__init__(message)
        self.status_code = status_code


def register_user(data):

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    # Validate name
    if not isinstance(name, str):
        raise RegistrationError("Name is required.")

    name = name.strip()

    if not 1 <= len(name) <= 100 or "\x00" in name:
        raise RegistrationError("Enter a valid name.")

    # Validate email
    if not isinstance(email, str):
        raise RegistrationError("Email is required.")

    try:

        validated_email = validate_email(
            email.strip(),
            check_deliverability=False,
            allow_smtputf8=False
        )

        email = validated_email.ascii_email.lower()

    except EmailNotValidError:

        raise RegistrationError("Enter a valid email address.")

    if len(email) > 254:
        raise RegistrationError("Email address is too long.")

    # Validate password
    if not isinstance(password, str):
        raise RegistrationError("Password is required.")

    if not 15 <= len(password) <= 128:
        raise RegistrationError(
            "Password must contain 15 to 128 characters."
        )

    # Hash password
    password_hash = password_hasher.hash(password)

    try:

        user = create_user(name, email, password_hash)

        db.session.commit()

        return {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }

    except IntegrityError as error:

        db.session.rollback()

        if isinstance(error.orig, UniqueViolation):
            raise RegistrationError(
                "Email is already registered.", 409
            )

        raise

    except SQLAlchemyError:

        db.session.rollback()
        raise
