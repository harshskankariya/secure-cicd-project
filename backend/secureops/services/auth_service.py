import secrets

from argon2 import PasswordHasher
from argon2.exceptions import (
    VerifyMismatchError,
    VerificationError,
    InvalidHashError
)
from email_validator import validate_email, EmailNotValidError
from psycopg.errors import UniqueViolation
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from ..extensions import db
from ..repositories.user_repository import (
    create_user,
    get_user_credentials_by_email
)


# Password hashing configuration

password_hasher = PasswordHasher(
    time_cost=2,
    memory_cost=19456,
    parallelism=1
)


# Dummy hash for nonexistent accounts

dummy_password_hash = password_hasher.hash(
    secrets.token_urlsafe(32)
)


# Custom registration error

class RegistrationError(ValueError):

    def __init__(self, message, status_code=400):

        super().__init__(message)
        self.status_code = status_code


# Custom login error

class LoginError(ValueError):
    pass


# User registration service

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

        raise RegistrationError(
            "Enter a valid email address."
        )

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


# User login service

def login_user(data):

    email = data.get("email")
    password = data.get("password")

    # Validate credentials

    if not isinstance(email, str):
        raise LoginError("Invalid email or password.")

    if not isinstance(password, str):
        raise LoginError("Invalid email or password.")

    if not 15 <= len(password) <= 128:
        raise LoginError("Invalid email or password.")

    # Normalize email

    try:

        validated_email = validate_email(
            email.strip(),
            check_deliverability=False,
            allow_smtputf8=False
        )

        email = validated_email.ascii_email.lower()

    except EmailNotValidError:

        raise LoginError("Invalid email or password.")

    # Retrieve user credentials

    user = get_user_credentials_by_email(email)

    # Choose stored or dummy password hash

    stored_hash = (
        user["password_hash"]
        if user is not None
        else dummy_password_hash
    )

    # Verify entered password

    try:

        password_hasher.verify(stored_hash, password)

    except VerifyMismatchError:

        raise LoginError("Invalid email or password.")

    except (VerificationError, InvalidHashError, UnicodeError):

        raise LoginError("Invalid email or password.")

    # Reject nonexistent accounts

    if user is None:
        raise LoginError("Invalid email or password.")

    # Return safe user information

    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"]
    }