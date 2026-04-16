from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from typing import List, Optional
from app.models.flight import Flight, FlightCreate, FlightUpdate
from app.auth.dependencies import get_current_user, require_admin
from app.core.database import get_supabase

router = APIRouter(prefix="/flights", tags=["flights"])

@router.get("/", response_model=List[Flight])
async def get_flights(
    source: Optional[str] = None,
    destination: Optional[str] = None,
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None)
):
    supabase = get_supabase()
    query = supabase.table("flights").select("*")
    
    if source and source.strip():
        query = query.ilike("source", f"%{source.strip()}%")
    if destination and destination.strip():
        query = query.ilike("destination", f"%{destination.strip()}%")
    if min_price is not None:
        query = query.gte("price", min_price)
    if max_price is not None:
        query = query.lte("price", max_price)
    
    # Only show flights with available seats and in the future
    # query = query.gt("available_seats", 0) # Removed for admin view logic simplicity, but can be added for users
    
    response = query.execute()
    return response.data

@router.get("/{flight_id}", response_model=Flight)
async def get_flight(flight_id: str):
    supabase = get_supabase()
    response = supabase.table("flights").select("*").eq("id", flight_id).single().execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Flight not found")
    return response.data

@router.post("/", response_model=Flight)
async def create_flight(flight: FlightCreate, user: dict = Depends(require_admin)):
    supabase = get_supabase()
    response = supabase.table("flights").insert(flight.dict()).execute()
    if not response.data:
        raise HTTPException(status_code=400, detail="Could not create flight")
    return response.data[0]

@router.put("/{flight_id}", response_model=Flight)
async def update_flight(flight_id: str, flight: FlightUpdate, user: dict = Depends(require_admin)):
    supabase = get_supabase()
    # Filter out None values
    update_data = {k: v for k, v in flight.dict().items() if v is not None}
    response = supabase.table("flights").update(update_data).eq("id", flight_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Flight not found")
    return response.data[0]

@router.delete("/{flight_id}")
async def delete_flight(flight_id: str, user: dict = Depends(require_admin)):
    supabase = get_supabase()
    response = supabase.table("flights").delete().eq("id", flight_id).execute()
    return {"message": "Flight deleted successfully"}
