import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Booking {
  id: string;
  user_id: string;
  movie_id: string;
  seats: number;
  total_amount: number;
  booking_date: string;
  show_time: string;
  payment_status: "pending" | "paid" | "cancelled";
  created_at: string;
  updated_at: string;
   showtime_id?: string;
   selected_seats?: { row: number; seat: number; label: string }[];
  movie?: {
    title: string;
    poster_url: string | null;
  };
}

export const useBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchBookings = async () => {
    if (!user) {
      setBookings([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          movie:movies(title, poster_url)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBookings(data as Booking[]);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();

    if (!user) return;

    // Set up real-time subscription
    const channel = supabase
      .channel("bookings-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings", filter: `user_id=eq.${user.id}` },
        () => {
          fetchBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const createBooking = async (
    movieId: string,
    seats: number,
    totalAmount: number,
    showTime: string
  ) => {
    if (!user) {
      return { error: new Error("You must be logged in to book") };
    }

    try {
      const { data, error } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          movie_id: movieId,
          seats,
          total_amount: totalAmount,
          show_time: showTime,
          payment_status: "pending",
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  };

   const createBookingWithSeats = async (
     movieId: string,
     seats: number,
     totalAmount: number,
     showTime: string,
     showtimeId: string,
     selectedSeats: { row: number; seat: number; label: string }[]
   ) => {
     if (!user) {
       return { error: new Error("You must be logged in to book") };
     }
 
     try {
       const { data, error } = await supabase
         .from("bookings")
         .insert({
           user_id: user.id,
           movie_id: movieId,
           seats,
           total_amount: totalAmount,
           show_time: showTime,
           payment_status: "pending",
           showtime_id: showtimeId,
           selected_seats: selectedSeats,
         })
         .select()
         .single();
 
       if (error) throw error;
       return { data, error: null };
     } catch (err) {
       return { data: null, error: err as Error };
     }
   };
 
  const processPayment = async (bookingId: string): Promise<boolean> => {
    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const { error } = await supabase
        .from("bookings")
        .update({ payment_status: "paid" })
        .eq("id", bookingId);

      if (error) throw error;

      // Mock email notification - show toast
      toast({
        title: "📧 Booking Confirmation Sent!",
        description: "A confirmation email has been sent to your registered email address.",
      });

      return true;
    } catch (err) {
      console.error("Payment processing failed:", err);
      return false;
    }
  };

  return {
    bookings,
    loading,
    createBooking,
     createBookingWithSeats,
    processPayment,
    refetch: fetchBookings,
  };
};
