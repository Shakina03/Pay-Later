# db.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os
from urllib.parse import quote_plus
# MySQL configuration - WSL MySQL
MYSQL_USER = os.getenv("MYSQL_USER", "sheena_app")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "StrongPass@123")
MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "Sheena_db")

ENCODED_PASSWORD = quote_plus(MYSQL_PASSWORD)

DATABASE_URL = (
    f"mysql+pymysql://{MYSQL_USER}:{ENCODED_PASSWORD}"
    f"@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"
)

# Create Base here
Base = declarative_base()

# Engine
engine = create_engine(DATABASE_URL, echo=True)

# Session factory
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

def init_db():
    """Create tables if they don't exist"""
    Base.metadata.create_all(bind=engine)
    print("✅ Tables created successfully!")

def get_db():
    """Provide a session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()








