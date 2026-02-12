from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import Users
from auth.password import hash_password, verify_password


# -------------------------------
# Register user (with password)
# -------------------------------
def register_user(session: Session, username: str, password: str, name: str, credit_limit: float):
    if session.query(Users).filter(Users.username == username).first():
        raise HTTPException(status_code=400, detail="Username already registered")

    user = Users(
        username=username,
        hashed_password=hash_password(password),
        name=name,
        credit_limit=credit_limit,
        original_credit_limit=credit_limit,  # Store original credit limit
        pay_backs=0.0,
        is_repaid=1
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


# -------------------------------
# Authenticate user (login)
# -------------------------------
def authenticate_user(session: Session, username: str, password: str):
    user = session.query(Users).filter(Users.username == username).first()
    if not user or not verify_password(password, user.hashed_password):
        return None
    return user


# -------------------------------
# Get all users
# -------------------------------
def get_users(session: Session):
    return session.query(Users).all()


# -------------------------------
# Get remaining pay_backs
# -------------------------------
def get_user_paybacks(session: Session, user_id: int):
    user = session.query(Users).filter(Users.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "user_id": user.id,
        "name": user.name,
        "pay_backs": user.pay_backs,
        "is_repaid": user.is_repaid,
        "balance": user.balance
    }


# -------------------------------
# Repay user pay_backs
# -------------------------------
def repay_user(session: Session, user_id: int, amount: float):
    user = session.query(Users).filter(Users.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if amount <= 0:
        raise HTTPException(status_code=400, detail="Repayment must be greater than 0")
    if amount > user.pay_backs:
        raise HTTPException(status_code=400, detail="Repayment exceeds remaining pay_backs")

    user.pay_backs -= amount
    user.pay_backs = max(user.pay_backs, 0)
    user.is_repaid = 1 if user.pay_backs == 0 else 0
    
    # Restore original credit limit when fully repaid
    if user.pay_backs == 0:
        user.credit_limit = user.original_credit_limit

    session.commit()
    session.refresh(user)

    return {
        "message": f"User {user.name} repaid {amount}. Remaining pay_backs: {user.pay_backs}",
        "is_repaid": user.is_repaid,
        "balance": user.balance,
        "credit_limit": user.credit_limit
    }


# -------------------------------
# Borrow money (update pay_backs)
# -------------------------------
def borrow_from_lazypay(session: Session, user_id: int, amount: float):
    user = session.query(Users).filter(Users.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Borrowed amount must be greater than 0")
    if amount > user.credit_limit:
        raise HTTPException(status_code=400, detail="Insufficient credit limit")

    user.pay_backs += amount
    user.is_repaid = 0
    user.credit_limit -= amount

    session.commit()
    session.refresh(user)

    return {
        "message": f"User {user.name} borrowed {amount}. Total pay_backs: {user.pay_backs}",
        "pay_backs": user.pay_backs,
        "is_repaid": user.is_repaid,
        "credit_limit": user.credit_limit,
        "balance": user.balance
    }
