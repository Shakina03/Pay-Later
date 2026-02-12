from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from databases.db import get_db
from services.lazypay import add_lazypay, get_lazypays
from pydantic import BaseModel

# --- SCHEMAS ---
class LazypayBase(BaseModel):
    name: str
    commission: int

class LazypayCreate(LazypayBase):
    pass

class LazypayOut(LazypayBase):
    id: int

    class Config:
        from_attributes = True  # ✅ Pydantic v2

# --- ROUTER ---
router = APIRouter(prefix="/lazypay", tags=["Lazypay"])

@router.post("/", response_model=LazypayOut, status_code=status.HTTP_201_CREATED)
def create_lazypay_router(lazypay: LazypayCreate, db: Session = Depends(get_db)):
    return add_lazypay(db, lazypay.name, lazypay.commission)

@router.get("/", response_model=list[LazypayOut])
def list_lazypays_router(db: Session = Depends(get_db)):
    return get_lazypays(db)


