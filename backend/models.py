# models.py
from sqlalchemy import Column, Integer, String, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from databases.db import Base

# -------------------------------
# Users
# -------------------------------
# models.py
class Users(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False)   # ✅ NEW
    hashed_password = Column(String(255), nullable=False)        # ✅ NEW
    name = Column(String(50), nullable=False)
    credit_limit = Column(Float, default=0.0)
    original_credit_limit = Column(Float, default=0.0)  # Track original credit limit
    pay_backs = Column(Float, default=0.0)
    is_repaid = Column(Integer, default=1)

    transactions = relationship("Transactions", back_populates="user")

    @property
    def balance(self):
        return self.credit_limit - self.pay_backs

# -------------------------------
# Lazypay
# -------------------------------
class Lazypay(Base):
    __tablename__ = "lazypay"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False)
    commission = Column(Float, default=0.0)


# -------------------------------
# Merchant
# -------------------------------
class Merchant(Base):
    __tablename__ = "merchants"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone = Column(Integer, unique=True, nullable=False)
    commission = Column(Float, nullable=False)
    total_income = Column(Float, default=0.0)   # Gross income from users
    total_earning = Column(Float, default=0.0)  # Net income after Lazypay cut

    transactions = relationship("Transactions", back_populates="merchant")


# -------------------------------
# Transactions
# -------------------------------
class Transactions(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    merchant_id = Column(Integer, ForeignKey("merchants.id"))
    userpaid_amount = Column(Float, default=0.0)
    paylater_commission = Column(Float, default=0.0)
    merchant_amount = Column(Float, default=0.0)
    is_repaid = Column(Boolean, default=False)

    # 🔹 new column for cumulative dues
    total_dues = Column(Float, default=0.0)

    user = relationship("Users", back_populates="transactions")
    merchant = relationship("Merchant", back_populates="transactions")
