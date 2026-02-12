from sqlalchemy.orm import Session
from fastapi import HTTPException
from models import Users, Merchant, Transactions

def add_transaction(session: Session, user_id: int, merchant_id: int, amount: float):
    # Fetch user
    user = session.query(Users).filter(Users.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Validate amount
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Transaction amount must be greater than 0")

    # Check credit limit
    if amount > user.credit_limit:
        raise HTTPException(status_code=400, detail="Insufficient credit limit")

    # Fetch merchant
    merchant = session.query(Merchant).filter(Merchant.id == merchant_id).first()
    if not merchant:
        raise HTTPException(status_code=404, detail="Merchant not found")

    # Calculate Lazypay commission
    company_fee = (merchant.commission / 100) * amount
    merchant_amount = amount - company_fee

    # Calculate total dues across all users (before adding new txn)
    total_dues = session.query(Users).with_entities(
        (Users.pay_backs).label("dues")
    ).all()
    total_dues_sum = sum(d[0] for d in total_dues)

    # Create transaction
    txn = Transactions(
        user_id=user_id,
        merchant_id=merchant_id,
        userpaid_amount=amount,
        paylater_commission=company_fee,
        merchant_amount=merchant_amount,
        total_dues=total_dues_sum + amount  # include this txn in total dues
    )

    # Update merchant income & earnings
    merchant.total_income += amount
    merchant.total_earning += merchant_amount

    # Update user dues
    user.credit_limit -= amount
    user.pay_backs += amount  # outstanding dues
    user.is_repaid = 0

    session.add(txn)
    session.commit()
    session.refresh(txn)
    return txn


def get_transactions(session: Session):
    return session.query(Transactions).all()
