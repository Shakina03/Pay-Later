import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from databases.db import get_db, Base
from main import app
from services.lazypay import _calculate_credit_limit, assign_credit_limit_to_user, get_user_credit_status
from models import Users
from auth.password import hash_password

# Test database setup (SQLite for tests)
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    yield db
    db.close()
    Base.metadata.drop_all(bind=engine)

class TestCreditLimitCalculation:
    def test_young_user_credit_limit(self):
        assert _calculate_credit_limit(18) == 2000.0
        assert _calculate_credit_limit(25) == 2000.0

    def test_mid_age_user_credit_limit(self):
        assert _calculate_credit_limit(26) == 5000.0
        assert _calculate_credit_limit(40) == 5000.0
        assert _calculate_credit_limit(50) == 5000.0

    def test_elder_user_credit_limit(self):
        assert _calculate_credit_limit(51) == 10000.0
        assert _calculate_credit_limit(65) == 10000.0

class TestCreditLimitAssignment:
    def test_assign_credit_limit_to_user(self, db_session):
        user = Users(
            username="testuser",
            hashed_password=hash_password("password"),
            name="Test User",
            credit_limit=0.0,
            pay_backs=0.0,
            is_repaid=1
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        updated_user = assign_credit_limit_to_user(db_session, user, 26)
        assert updated_user.credit_limit == 5000.0
        assert updated_user.id == user.id
        assert updated_user.name == "Test User"

class TestCreditStatus:
    def test_get_user_credit_status(self, db_session):
        user = Users(
            username="statususer",
            hashed_password=hash_password("password"),
            name="Status User",
            credit_limit=10000.0,
            pay_backs=5000.0,
            is_repaid=0
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)

        status = get_user_credit_status(db_session, user.id)

        assert status is not None
        assert status["user_id"] == user.id
        assert status["name"] == "Status User"
        assert status["credit_limit"] == 10000.0
        assert status["pay_backs"] == 5000.0
        assert status["is_repaid"] == 0
        assert status["balance"] == 5000.0

class TestUserRegistrationIntegration:
    def test_user_registration_with_credit_limit(self, db_session):
        test_cases = [
            {"age": 20, "expected_limit": 2000.0},
            {"age": 30, "expected_limit": 5000.0},
            {"age": 55, "expected_limit": 10000.0}
        ]

        for i, case in enumerate(test_cases):
            response = client.post("/users/register", json={
                "username": f"testuser{i}",
                "password": "password123",
                "name": f"Test User {i}",
                "age": case["age"]
            })

            assert response.status_code == 200
            data = response.json()
            assert data["credit_limit"] == case["expected_limit"]
            assert data["name"] == f"Test User {i}"
            assert data["pay_backs"] == 0.0
            assert data["is_repaid"] == 1









