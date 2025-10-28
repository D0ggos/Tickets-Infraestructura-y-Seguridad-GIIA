import os
from pathlib import Path

# Base dir is the backend/fastapi folder
BASE_DIR = Path(__file__).resolve().parent

# SQLite file path
SQLITE_FILE = os.environ.get("SQLITE_FILE", str(BASE_DIR / "db.sqlite3"))
DATABASE_URL = f"sqlite:///{SQLITE_FILE}"

# JWT / Auth
JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "change-me-please-and-use-env")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
ALGORITHM = "HS256"

# CORS
FRONTEND_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
