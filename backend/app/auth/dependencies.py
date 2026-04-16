from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from app.core.config import get_settings
from app.core.database import get_supabase

settings = get_settings()
security = HTTPBearer()

from fastapi import Request

async def get_current_user(request: Request):
    user_id = request.headers.get("X-User-Id")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "X-User-Id"},
        )
    
    # Try to resolve profile for role info; if not present, still allow user-scoped APIs.
    supabase = get_supabase()
    try:
        response = (
            supabase
            .table("user_profiles")
            .select("*")
            .eq("id", user_id)
            .limit(1)
            .execute()
        )

        if response.data:
            return response.data[0]
    except Exception:
        pass

    # Fallback user object for non-admin operations.
    return {"id": user_id, "role": "user"}

async def require_admin(user: dict = Depends(get_current_user)):
    # We also check the user_profiles table for the 'admin' role to be safe
    supabase = get_supabase()
    response = supabase.table("user_profiles").select("role").eq("id", user["id"]).single().execute()
    
    if not response.data or response.data.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return user
