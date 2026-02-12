from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from databases.db import get_db
from models import Users, Merchant, Transactions
from auth.dependencies import get_current_user

# -------------------------
# SCHEMAS
# -------------------------
class TransactionBase(BaseModel):
    user_id: int
    merchant_id: int
    userpaid_amount: float
    paylater_commission: float
    merchant_amount: float

class TransactionCreate(BaseModel):
    merchant_id: int
    amount: float  # Amount user pays

class TransactionOut(TransactionBase):
    id: int
    merchant_total_earning: float

    class Config:
        from_attributes = True

# -------------------------
# ROUTER
# -------------------------
router = APIRouter(
    prefix="/transactions",
    tags=["transactions"]
)

@router.post("/", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(txn: TransactionCreate, db: Session = Depends(get_db), current_user: Users = Depends(get_current_user)):
    # Use authenticated user
    user = current_user
    if txn.amount > user.credit_limit:
        raise HTTPException(status_code=400, detail="Insufficient credit limit")

    # Fetch merchant
    merchant = db.query(Merchant).filter(Merchant.id == txn.merchant_id).first()
    if not merchant:
        raise HTTPException(status_code=404, detail="Merchant not found")

    # Calculate commission
    company_fee = (merchant.commission / 100) * txn.amount
    merchant_amount = txn.amount - company_fee

    # Create transaction
    transaction = Transactions(
        user_id=user.id,
        merchant_id=txn.merchant_id,
        userpaid_amount=txn.amount,
        paylater_commission=company_fee,
        merchant_amount=merchant_amount
    )

    # Update merchant earnings and user credit limit
    merchant.total_income += txn.amount
    merchant.total_earning += merchant_amount
    user.credit_limit -= txn.amount
    user.pay_backs += txn.amount  # outstanding dues
    user.is_repaid = 0

    db.add(transaction)
    db.commit()
    db.refresh(transaction)

    return {
        "id": transaction.id,
        "user_id": transaction.user_id,
        "merchant_id": transaction.merchant_id,
        "userpaid_amount": transaction.userpaid_amount,
        "paylater_commission": transaction.paylater_commission,
        "merchant_amount": transaction.merchant_amount,
        "merchant_total_earning": merchant.total_earning
    }

@router.get("/", response_model=list[TransactionOut])
def list_transactions(db: Session = Depends(get_db)):
    transactions = db.query(Transactions).all()
    result = []
    for txn in transactions:
        merchant = db.query(Merchant).filter(Merchant.id == txn.merchant_id).first()
        result.append({
            "id": txn.id,
            "user_id": txn.user_id,
            "merchant_id": txn.merchant_id,
            "userpaid_amount": txn.userpaid_amount,
            "paylater_commission": txn.paylater_commission,
            "merchant_amount": txn.merchant_amount,
            "merchant_total_earning": merchant.total_earning if merchant else 0
        })
    return result
