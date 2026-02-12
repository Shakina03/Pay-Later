from sqlalchemy.orm import Session
from models import Merchant

def add_merchant(session: Session, name: str, phone: int, commission: float):
    merchant = Merchant(name=name, phone=phone, commission=commission)
    session.add(merchant)
    session.commit()
    session.refresh(merchant)
    return merchant

def get_merchants(session: Session):
    return session.query(Merchant).all()



