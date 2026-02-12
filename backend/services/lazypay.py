from sqlalchemy.orm import Session
from models import Lazypay

def add_lazypay(session: Session, name: str, commission: int):
    lazypay = Lazypay(name=name, commission=commission)
    session.add(lazypay)
    session.commit()
    session.refresh(lazypay)
    return lazypay

def get_lazypays(session: Session):
    return session.query(Lazypay).all()
