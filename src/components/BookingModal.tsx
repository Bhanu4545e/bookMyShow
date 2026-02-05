 import { useState } from "react";
 import { useNavigate } from "react-router-dom";
 import { X, Users } from "lucide-react";
 import { Movie } from "@/hooks/useMovies";
 import { useBookings } from "@/hooks/useBookings";
 import { useAuth } from "@/contexts/AuthContext";
 import { useTheaters, Showtime, Theater, SeatReservation } from "@/hooks/useTheaters";
 import TheaterShowtimes from "@/components/booking/TheaterShowtimes";
 import SeatSelection from "@/components/booking/SeatSelection";
 import TicketCounter from "@/components/booking/TicketCounter";
 import DateSelector from "@/components/booking/DateSelector";
 import PaymentPage from "@/components/booking/PaymentPage";
 import { PaymentMethod } from "@/components/booking/PaymentMethodSelector";
 import { Button } from "@/components/ui/button";
 import { useToast } from "@/hooks/use-toast";
 
 interface BookingModalProps {
   movie: Movie;
   isOpen: boolean;
   onClose: () => void;
 }
 
 const BookingModal = ({ movie, isOpen, onClose }: BookingModalProps) => {
   const [seats, setSeats] = useState(1);
   const [step, setStep] = useState<"tickets" | "theaters" | "seats" | "payment" | "processing" | "success">("tickets");
   const [selectedShowtime, setSelectedShowtime] = useState<Showtime | null>(null);
   const [selectedTheater, setSelectedTheater] = useState<Theater | null>(null);
   const [selectedSeats, setSelectedSeats] = useState<{ row: number; seat: number; label: string }[]>([]);
   const [reservedSeats, setReservedSeats] = useState<SeatReservation[]>([]);
   const [loadingSeats, setLoadingSeats] = useState(false);
 
   const { user } = useAuth();
   const { processPayment, createBookingWithSeats } = useBookings();
   const { showtimesByTheater, loading: loadingShowtimes, fetchSeatReservations, reserveSeats: reserveSeatsFn, selectedDate, changeDate } = useTheaters(movie.id);
   const { toast } = useToast();
   const navigate = useNavigate();
 
   const totalAmount = seats * movie.ticket_price;
 
   const handleProceedToTheaters = () => {
     if (!user) {
       toast({
         variant: "destructive",
         title: "Login Required",
         description: "Please sign in to book tickets.",
       });
       onClose();
       navigate("/auth");
       return;
     }
     setStep("theaters");
   };
 
   const handleSelectShowtime = async (showtime: Showtime, theater: Theater) => {
     setSelectedShowtime(showtime);
     setSelectedTheater(theater);
     setLoadingSeats(true);
     setStep("seats");
 
     const reserved = await fetchSeatReservations(showtime.id);
     setReservedSeats(reserved);
     setLoadingSeats(false);
   };
 
   const handleSelectSeats = (selected: { row: number; seat: number; label: string }[]) => {
     setSelectedSeats(selected);
     setStep("payment");
   };
 
   const handlePayment = async (method: PaymentMethod) => {
     if (!selectedShowtime || !selectedTheater) return;
 
     // Log payment method for mock purposes
     console.log(`Processing payment with method: ${method}`);
 
     setStep("processing");
 
     const { data: booking, error } = await createBookingWithSeats(
       movie.id,
       seats,
       totalAmount,
       selectedShowtime.show_time,
       selectedShowtime.id,
       selectedSeats
     );
 
     if (error || !booking) {
       toast({
         variant: "destructive",
         title: "Booking Failed",
         description: error?.message || "Failed to create booking. Please try again.",
       });
       setStep("seats");
       return;
     }
 
     // Reserve the seats
     const seatsReserved = await reserveSeatsFn(
       selectedShowtime.id,
       selectedSeats.map((s) => ({ row: s.row, seat: s.seat })),
       booking.id
     );
 
     if (seatsReserved) {
       const paymentSuccess = await processPayment(booking.id);
 
       if (paymentSuccess) {
         setStep("success");
       } else {
         toast({
           variant: "destructive",
           title: "Payment Failed",
           description: "Payment processing failed. Please try again.",
         });
         setStep("seats");
       }
     } else {
       toast({
         variant: "destructive",
         title: "Seat Reservation Failed",
         description: "Could not reserve seats. They may have been taken. Please try again.",
       });
       setStep("seats");
       // Refresh seats
       const reserved = await fetchSeatReservations(selectedShowtime.id);
       setReservedSeats(reserved);
     }
   };
 
   const handleClose = () => {
     setStep("tickets");
     setSeats(1);
     setSelectedShowtime(null);
     setSelectedTheater(null);
     setSelectedSeats([]);
     setReservedSeats([]);
     onClose();
   };
 
   if (!isOpen) return null;
 
   return (
     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
       {/* Backdrop */}
       <div
         className="absolute inset-0 bg-background/80 backdrop-blur-sm"
         onClick={handleClose}
       />
 
       {/* Modal */}
       <div className="relative bg-card border border-border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
         {/* Header */}
         <div className="relative h-40 sticky top-0">
           <img
             src={movie.backdrop_url || movie.poster_url || ""}
             alt={movie.title}
             className="w-full h-full object-cover"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
           <button
             onClick={handleClose}
             className="absolute top-4 right-4 w-8 h-8 rounded-full bg-background/50 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background/80 transition-colors"
           >
             <X className="w-4 h-4" />
           </button>
           <div className="absolute bottom-4 left-4">
             <h2 className="text-xl font-bold text-foreground">{movie.title}</h2>
             <p className="text-muted-foreground text-sm">{movie.genres.join(" • ")}</p>
           </div>
         </div>
 
         {/* Content */}
         <div className="p-6">
           {step === "tickets" && (
             <>
               {/* Number of Tickets */}
               <div className="mb-6">
                 <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-3">
                   <Users className="w-4 h-4" />
                   How many tickets?
                 </label>
                 <TicketCounter count={seats} onCountChange={setSeats} />
               </div>
 
               {/* Date Selection */}
               <DateSelector selectedDate={selectedDate} onSelectDate={changeDate} />
 
               {/* Price Summary */}
               <div className="bg-secondary/50 rounded-xl p-4 mb-6">
                 <div className="flex justify-between text-sm text-muted-foreground mb-2">
                   <span>Ticket Price</span>
                   <span>₹{movie.ticket_price} × {seats}</span>
                 </div>
                 <div className="flex justify-between text-lg font-bold text-foreground">
                   <span>Total</span>
                   <span className="text-primary">₹{totalAmount}</span>
                 </div>
               </div>
 
               <Button onClick={handleProceedToTheaters} className="w-full" size="lg">
                 Select Theater & Showtime
               </Button>
             </>
           )}
 
           {step === "theaters" && (
             <TheaterShowtimes
               movieTitle={movie.title}
               showtimesByTheater={showtimesByTheater}
               loading={loadingShowtimes}
               onSelectShowtime={handleSelectShowtime}
             />
           )}
 
           {step === "seats" && selectedTheater && selectedShowtime && (
             <SeatSelection
               theater={selectedTheater}
               showtimeId={selectedShowtime.id}
               maxSeats={seats}
               reservedSeats={reservedSeats}
               loading={loadingSeats}
               onSelectSeats={handleSelectSeats}
               onBack={() => setStep("theaters")}
             />
           )}
 
           {(step === "payment" || step === "processing" || step === "success") &&
             selectedTheater &&
             selectedShowtime && (
               <PaymentPage
                 movie={movie}
                 theater={selectedTheater}
                 showtime={selectedShowtime}
                 selectedDate={selectedDate}
                 seats={selectedSeats}
                 totalAmount={totalAmount}
                 step={step}
                 onPay={handlePayment}
                 onBack={() => setStep("seats")}
                 onClose={handleClose}
               />
           )}
         </div>
       </div>
     </div>
   );
 };
 
 export default BookingModal;
