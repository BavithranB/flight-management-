from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class FlightBase(BaseModel):
    airline: str
    flight_number: str
    source: str
    destination: str
    departure_time: datetime
    arrival_time: datetime
    price: float
    total_seats: int
    available_seats: int

class FlightCreate(FlightBase):
    pass

class FlightUpdate(BaseModel):
    airline: Optional[str] = None
    flight_number: Optional[str] = None
    source: Optional[str] = None
    destination: Optional[str] = None
    departure_time: Optional[datetime] = None
    arrival_time: Optional[datetime] = None
    price: Optional[float] = None
    total_seats: Optional[int] = None
    available_seats: Optional[int] = None

class Flight(FlightBase):
    id: str

    class Config:
        from_attributes = True

class BookingBase(BaseModel):
    flight_id: str
    seat_number: Optional[str] = None

class BookingCreate(BookingBase):
    pass

class Booking(BookingBase):
    id: str
    user_id: str
    status: str
    created_at: datetime
    flight: Optional[Flight] = None

    class Config:
        from_attributes = True
