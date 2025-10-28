from passlib.context import CryptContext
from passlib.hash import pbkdf2_sha256
import logging

# Prefer pbkdf2_sha256 for compatibility (bcrypt has a 72-byte limit and
# can produce runtime issues with some bcrypt package versions). We still
# include bcrypt in schemes so existing bcrypt hashes verify correctly.
pwd_context = CryptContext(schemes=["pbkdf2_sha256", "bcrypt"], deprecated="auto")


def get_password_hash(password: str) -> str:
    try:
        return pwd_context.hash(password)
    except Exception as e:
        # fallback to pbkdf2_sha256 directly if CryptContext/bcrypt fails
        logging.exception("password hash with CryptContext failed, falling back to pbkdf2_sha256")
        return pbkdf2_sha256.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        # If verification via context fails (e.g. broken bcrypt), try pbkdf2
        try:
            return pbkdf2_sha256.verify(plain_password, hashed_password)
        except Exception:
            return False
