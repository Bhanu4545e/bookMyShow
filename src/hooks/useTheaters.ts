 import { useEffect, useState, useCallback } from "react";
 import { format } from "date-fns";
 import { supabase } from "@/integrations/supabase/client";
 
 export interface Theater {
   id: string;
   name: string;
   location: string;
   total_rows: number;
   seats_per_row: number;
 }
 
 export interface Showtime {
   id: string;
   movie_id: string;
   theater_id: string;
   show_date: string;
   show_time: string;
   price_multiplier: number;
   theater?: Theater;
 }
 
 export interface SeatReservation {
   id: string;
   showtime_id: string;
   row_number: number;
   seat_number: number;
   status: "available" | "reserved" | "booked";
 }
 
 export const useTheaters = (movieId?: string) => {
   const [theaters, setTheaters] = useState<Theater[]>([]);
   const [showtimes, setShowtimes] = useState<Showtime[]>([]);
   const [loading, setLoading] = useState(true);
   const [selectedDate, setSelectedDate] = useState<Date>(new Date());
 
   const fetchTheaters = async () => {
     try {
       const { data, error } = await supabase
         .from("theaters")
         .select("*")
         .order("name");
 
       if (error) throw error;
       setTheaters(data as Theater[]);
     } catch (err) {
       console.error("Failed to fetch theaters:", err);
     }
   };
 
   const fetchShowtimesForMovie = useCallback(async (movieId: string, date: Date) => {
     setLoading(true);
     try {
       const dateStr = format(date, "yyyy-MM-dd");
       const { data, error } = await supabase
         .from("showtimes")
         .select(`
           *,
           theater:theaters(*)
         `)
         .eq("movie_id", movieId)
         .eq("show_date", dateStr)
         .order("show_time");
 
       if (error) throw error;
       setShowtimes(data as Showtime[]);
     } catch (err) {
       console.error("Failed to fetch showtimes:", err);
       setShowtimes([]);
     } finally {
       setLoading(false);
     }
   }, []);
 
   const fetchSeatReservations = async (showtimeId: string): Promise<SeatReservation[]> => {
     try {
       const { data, error } = await supabase
         .from("seat_reservations")
         .select("*")
         .eq("showtime_id", showtimeId);
 
       if (error) throw error;
       return data as SeatReservation[];
     } catch (err) {
       console.error("Failed to fetch seat reservations:", err);
       return [];
     }
   };
 
   const reserveSeats = async (
     showtimeId: string,
     seats: { row: number; seat: number }[],
     bookingId: string
   ): Promise<boolean> => {
     try {
       const reservations = seats.map((s) => ({
         showtime_id: showtimeId,
         booking_id: bookingId,
         row_number: s.row,
         seat_number: s.seat,
         status: "booked" as const,
       }));
 
       const { error } = await supabase
         .from("seat_reservations")
         .upsert(reservations, { onConflict: "showtime_id,row_number,seat_number" });
 
       if (error) throw error;
       return true;
     } catch (err) {
       console.error("Failed to reserve seats:", err);
       return false;
     }
   };
 
   useEffect(() => {
     fetchTheaters();
     if (movieId) {
       fetchShowtimesForMovie(movieId, selectedDate);
     } else {
       setLoading(false);
     }
   }, [movieId, selectedDate, fetchShowtimesForMovie]);
 
   const changeDate = useCallback((date: Date) => {
     setSelectedDate(date);
   }, []);
 
   // Group showtimes by theater
   const showtimesByTheater = showtimes.reduce((acc, st) => {
     const theaterId = st.theater_id;
     if (!acc[theaterId]) {
       acc[theaterId] = {
         theater: st.theater as Theater,
         showtimes: [],
       };
     }
     acc[theaterId].showtimes.push(st);
     return acc;
   }, {} as Record<string, { theater: Theater; showtimes: Showtime[] }>);
 
   return {
     theaters,
     showtimes,
     showtimesByTheater,
     loading,
     selectedDate,
     changeDate,
     fetchSeatReservations,
     reserveSeats,
     refetch: () => movieId && fetchShowtimesForMovie(movieId, selectedDate),
   };
 };