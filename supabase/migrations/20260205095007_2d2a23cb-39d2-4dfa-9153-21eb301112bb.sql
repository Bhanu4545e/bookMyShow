-- Create theaters table
CREATE TABLE public.theaters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  total_rows INTEGER NOT NULL DEFAULT 10,
  seats_per_row INTEGER NOT NULL DEFAULT 15,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on theaters
ALTER TABLE public.theaters ENABLE ROW LEVEL SECURITY;

-- Anyone can view theaters
CREATE POLICY "Anyone can view theaters" 
ON public.theaters 
FOR SELECT 
USING (true);

-- Admins can manage theaters
CREATE POLICY "Admins can insert theaters" 
ON public.theaters 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update theaters" 
ON public.theaters 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete theaters" 
ON public.theaters 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create showtimes table (connects movies to theaters with specific times)
CREATE TABLE public.showtimes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  theater_id UUID NOT NULL REFERENCES public.theaters(id) ON DELETE CASCADE,
  show_date DATE NOT NULL DEFAULT CURRENT_DATE,
  show_time TEXT NOT NULL,
  price_multiplier NUMERIC NOT NULL DEFAULT 1.0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(movie_id, theater_id, show_date, show_time)
);

-- Enable RLS on showtimes
ALTER TABLE public.showtimes ENABLE ROW LEVEL SECURITY;

-- Anyone can view showtimes
CREATE POLICY "Anyone can view showtimes" 
ON public.showtimes 
FOR SELECT 
USING (true);

-- Admins can manage showtimes
CREATE POLICY "Admins can insert showtimes" 
ON public.showtimes 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update showtimes" 
ON public.showtimes 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete showtimes" 
ON public.showtimes 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create seat reservations table (tracks which seats are booked for which showtime)
CREATE TABLE public.seat_reservations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  showtime_id UUID NOT NULL REFERENCES public.showtimes(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  row_number INTEGER NOT NULL,
  seat_number INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'booked')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(showtime_id, row_number, seat_number)
);

-- Enable RLS on seat_reservations
ALTER TABLE public.seat_reservations ENABLE ROW LEVEL SECURITY;

-- Anyone can view seat reservations
CREATE POLICY "Anyone can view seat reservations" 
ON public.seat_reservations 
FOR SELECT 
USING (true);

-- Authenticated users can reserve seats
CREATE POLICY "Users can reserve seats" 
ON public.seat_reservations 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their reservations" 
ON public.seat_reservations 
FOR UPDATE 
USING (auth.uid() IS NOT NULL);

-- Add showtime_id to bookings table
ALTER TABLE public.bookings ADD COLUMN showtime_id UUID REFERENCES public.showtimes(id);
ALTER TABLE public.bookings ADD COLUMN selected_seats JSONB DEFAULT '[]'::jsonb;

-- Update triggers for updated_at
CREATE TRIGGER update_theaters_updated_at
BEFORE UPDATE ON public.theaters
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_showtimes_updated_at
BEFORE UPDATE ON public.showtimes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_seat_reservations_updated_at
BEFORE UPDATE ON public.seat_reservations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample theaters
INSERT INTO public.theaters (name, location, total_rows, seats_per_row) VALUES
('PVR Cinemas - Phoenix Mall', 'Lower Parel, Mumbai', 12, 18),
('INOX - Nariman Point', 'Nariman Point, Mumbai', 10, 16),
('Cinepolis - Andheri', 'Andheri West, Mumbai', 14, 20),
('PVR ICON - Infiniti Mall', 'Malad, Mumbai', 10, 15),
('INOX Megaplex - Inorbit', 'Malad West, Mumbai', 12, 18);

-- Create a function to generate showtimes for all movies at all theaters
DO $$
DECLARE
  m_id UUID;
  t_id UUID;
  show_times TEXT[] := ARRAY['10:00 AM', '1:30 PM', '4:00 PM', '7:30 PM', '10:00 PM'];
  st TEXT;
BEGIN
  FOR m_id IN SELECT id FROM public.movies WHERE availability = 'available' LOOP
    FOR t_id IN SELECT id FROM public.theaters LOOP
      FOREACH st IN ARRAY show_times LOOP
        INSERT INTO public.showtimes (movie_id, theater_id, show_date, show_time)
        VALUES (m_id, t_id, CURRENT_DATE, st)
        ON CONFLICT DO NOTHING;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;

-- Pre-populate some seats as booked (to simulate filled seats)
DO $$
DECLARE
  st_id UUID;
  r INTEGER;
  s INTEGER;
BEGIN
  FOR st_id IN SELECT id FROM public.showtimes LIMIT 10 LOOP
    -- Randomly book some seats
    FOR r IN 1..5 LOOP
      FOR s IN 1..3 LOOP
        INSERT INTO public.seat_reservations (showtime_id, row_number, seat_number, status)
        VALUES (st_id, r, s + (r * 2), 'booked')
        ON CONFLICT DO NOTHING;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;