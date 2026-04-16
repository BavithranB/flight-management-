from fastapi import APIRouter, Depends, HTTPException
from fastapi.encoders import jsonable_encoder
from typing import List
from app.models.flight import Booking, BookingCreate
from app.auth.dependencies import get_current_user, require_admin
from app.core.database import get_supabase

router = APIRouter(prefix="/bookings", tags=["bookings"])

@router.get("/", response_model=List[Booking])
async def get_user_bookings(user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    response = supabase.table("bookings").select("*, flight:flights(*)").eq("user_id", user["id"]).execute()
    # Pydantic will handle the datetime serialization from the list of dicts
    return response.data

@router.get("/all", response_model=List[Booking])
async def get_all_bookings(user: dict = Depends(require_admin)):
    supabase = get_supabase()
    response = supabase.table("bookings").select("*, flight:flights(*)").execute()
    return response.data

@router.post("/", response_model=dict)
async def book_flight(booking: BookingCreate, user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    
    # Use the RPC call to execute the book_flight function in Postgres
    # This ensures atomicity and prevents overbooking
    try:
        response = supabase.rpc("book_flight", {
            "p_flight_id": booking.flight_id,
            "p_user_id": user["id"],
            "p_seat_number": booking.seat_number or "AUTO"
        }).execute()
        
        if not response.data:
            raise HTTPException(status_code=400, detail="Booking failed. Flight might be full.")
            
        return {"message": "Booking successful", "booking_id": response.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{booking_id}/cancel")
async def cancel_booking(booking_id: str, user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    
    # Use RPC to ensure atomic seat replenishment
    try:
        response = supabase.rpc("cancel_booking", {
            "p_booking_id": booking_id,
            "p_user_id": user["id"]
        }).execute()
        
        if not response.data:
            raise HTTPException(status_code=400, detail="Cancellation failed or booking not found.")
            
        return {"message": "Booking cancelled successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
