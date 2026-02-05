-- Generate showtimes for the next 7 days for all available movies at all theaters
DO $$
DECLARE
  m_id UUID;
  t_id UUID;
  show_times TEXT[] := ARRAY['10:00 AM', '1:30 PM', '4:00 PM', '7:30 PM', '10:00 PM'];
  st TEXT;
  d INTEGER;
  show_date DATE;
BEGIN
  FOR d IN 1..6 LOOP
    show_date := CURRENT_DATE + d;
    FOR m_id IN SELECT id FROM public.movies WHERE availability = 'available' LOOP
      FOR t_id IN SELECT id FROM public.theaters LOOP
        FOREACH st IN ARRAY show_times LOOP
          INSERT INTO public.showtimes (movie_id, theater_id, show_date, show_time)
          VALUES (m_id, t_id, show_date, st)
          ON CONFLICT DO NOTHING;
        END LOOP;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;