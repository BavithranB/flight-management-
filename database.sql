-- 1. Create flights table
CREATE TABLE IF NOT EXISTS flights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    airline TEXT NOT NULL,
    flight_number TEXT NOT NULL,
    source TEXT NOT NULL,
    destination TEXT NOT NULL,
    departure_time TIMESTAMPTZ NOT NULL,
    arrival_time TIMESTAMPTZ NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    total_seats INTEGER NOT NULL,
    available_seats INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (available_seats >= 0 AND available_seats <= total_seats)
);

-- 2. Create user_profiles table (linked to auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
    seat_number TEXT,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for flights
CREATE POLICY "Flights are viewable by everyone" ON flights FOR SELECT USING (true);
CREATE POLICY "Only admins can modify flights" ON flights FOR ALL 
    USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'))
    WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

-- 6. RLS Policies for user_profiles
CREATE POLICY "Users can view their own profile" ON user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON user_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON user_profiles FOR SELECT 
    USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

-- 7. RLS Policies for bookings
CREATE POLICY "Users can view their own bookings" ON bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own bookings" ON bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all bookings" ON bookings FOR SELECT 
    USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

-- 8. Atomic Booking Function
CREATE OR REPLACE FUNCTION book_flight(p_flight_id UUID, p_user_id UUID, p_seat_number TEXT DEFAULT 'AUTO')
RETURNS UUID AS $$
DECLARE
    v_booking_id UUID;
BEGIN
    -- 1. Lock the flight row and check availability
    -- FOR UPDATE ensures no concurrent changes to this flight
    IF NOT EXISTS (
        SELECT 1 FROM flights 
        WHERE id = p_flight_id AND available_seats > 0 
        FOR UPDATE
    ) THEN
        RAISE EXCEPTION 'No seats available for this flight.';
    END IF;

    -- 2. Decrement available seats
    UPDATE flights 
    SET available_seats = available_seats - 1 
    WHERE id = p_flight_id;

    -- 3. Create booking
    INSERT INTO bookings (user_id, flight_id, seat_number)
    VALUES (p_user_id, p_flight_id, p_seat_number)
    RETURNING id INTO v_booking_id;

    RETURN v_booking_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Atomic Cancellation Function
CREATE OR REPLACE FUNCTION cancel_booking(p_booking_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_flight_id UUID;
BEGIN
    -- 1. Check if booking exists and belongs to user (or checker is admin)
    SELECT flight_id INTO v_flight_id FROM bookings
    WHERE id = p_booking_id AND (user_id = p_user_id OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'))
    AND status = 'confirmed'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Booking not found or already cancelled.';
    END IF;

    -- 2. Update booking status
    UPDATE bookings SET status = 'cancelled' WHERE id = p_booking_id;

    -- 3. Increment available seats
    UPDATE flights SET available_seats = available_seats + 1 WHERE id = v_flight_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10. Automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', COALESCE(new.raw_user_meta_data->>'role', 'user'));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
