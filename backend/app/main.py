from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import flights, bookings

app = FastAPI(title="Flight Ticket Management System")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(flights.router, prefix="/api")
app.include_router(bookings.router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "Welcome to the Flight Ticket Management System API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
