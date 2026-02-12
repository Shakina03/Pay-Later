from dotenv import load_dotenv
load_dotenv()  # MUST be first, before any db imports

from fastapi import FastAPI
from databases.db import init_db
from routers.users import router as userrout
from routers.merchant import router as merchantrout
from routers.transactions import router as transactionrout
from routers.lazypay import router as lazypayrout

# Import all models so SQLAlchemy knows about them
from models import Users, Merchant, Transactions, Lazypay


app = FastAPI(title="PayLater API")

# Root endpoint
@app.get("/")
async def root():
    return {"message": "Welcome to PayLater API"}

# Create tables
init_db()

# Include routers
app.include_router(userrout)
app.include_router(merchantrout)
app.include_router(transactionrout)
app.include_router(lazypayrout)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)




