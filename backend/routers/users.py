from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from databases.db import get_db
from services import users as user_service
from auth.jwt_handler import create_access_token
from auth.dependencies import get_current_user
from models import Users
from pydantic import BaseModel

router = APIRouter(prefix="/users", tags=["Users"])

# -------------------------------
# Schemas
# -------------------------------
class UserRegister(BaseModel):
    username: str
    password: str
    name: str
    credit_limit: float

class UserOut(BaseModel):
    id: int
    username: str
    name: str
    credit_limit: float
    original_credit_limit: float
    pay_backs: float
    is_repaid: int
    balance: float

    class Config:
        from_attributes = True

class RepayRequest(BaseModel):
    amount: float

class BorrowRequest(BaseModel):
    amount: float


# -------------------------------
# Auth Routes
# -------------------------------
@router.post("/register", response_model=UserOut)
def register(user: UserRegister, db: Session = Depends(get_db)):
    return user_service.register_user(db, user.username, user.password, user.name, user.credit_limit)

@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = user_service.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
    token = create_access_token({"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/me", response_model=UserOut)
def read_me(current_user: Users = Depends(get_current_user)):
    return current_user


# -------------------------------
# Business Logic Routes (Protected)
# -------------------------------
@router.get("/", response_model=list[UserOut])
def get_all_users(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return user_service.get_users(db)

@router.get("/{user_id}/paybacks")
def get_user_paybacks(user_id: int, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return user_service.get_user_paybacks(db, user_id)

@router.post("/{user_id}/repay")
def repay(user_id: int, request: RepayRequest, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return user_service.repay_user(db, user_id, request.amount)

@router.post("/{user_id}/borrow")
def borrow(user_id: int, request: BorrowRequest, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return user_service.borrow_from_lazypay(db, user_id, request.amount)



