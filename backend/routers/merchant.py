from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from databases.db import get_db
from services.merchant import add_merchant, get_merchants
from pydantic import BaseModel

# --- SCHEMAS ---
class MerchantBase(BaseModel):
    name: str
    phone: int
    commission: float

class MerchantCreate(MerchantBase):
    pass

class MerchantOut(MerchantBase):
    id: int

    class Config:
        from_attributes = True

# --- ROUTER ---
router = APIRouter(
    prefix='/merchant',
    tags=['merchant'],
)

@router.post('/', response_model=MerchantOut, status_code=status.HTTP_201_CREATED)
def create_merchant(merchant: MerchantCreate, db: Session = Depends(get_db)):
    db_merchant = add_merchant(db, merchant.name, merchant.phone, merchant.commission)
    return db_merchant

@router.get('/', response_model=list[MerchantOut])
def get_all_merchants(db: Session = Depends(get_db)):
    return get_merchants(db)



