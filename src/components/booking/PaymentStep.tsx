 import { CreditCard, Loader2, CheckCircle } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { Movie } from "@/hooks/useMovies";
 import { Theater, Showtime } from "@/hooks/useTheaters";
 
 interface PaymentStepProps {
   movie: Movie;
   theater: Theater;
   showtime: Showtime;
   seats: { row: number; seat: number; label: string }[];
   totalAmount: number;
   step: "payment" | "processing" | "success";
   onPay: () => void;
   onBack: () => void;
   onClose: () => void;
 }
 
 const PaymentStep = ({
   movie,
   theater,
   showtime,
   seats,
   totalAmount,
   step,
   onPay,
   onBack,
   onClose,
 }: PaymentStepProps) => {
   if (step === "processing") {
     return (
       <div className="text-center py-8">
         <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
         <h3 className="text-lg font-bold text-foreground mb-2">Processing Payment...</h3>
         <p className="text-muted-foreground text-sm">
           Please wait while we confirm your booking.
         </p>
       </div>
     );
   }
 
   if (step === "success") {
     return (
       <div className="text-center py-8">
         <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
         <h3 className="text-xl font-bold text-foreground mb-2">Booking Confirmed!</h3>
         <p className="text-muted-foreground text-sm mb-6">
           Your tickets for {movie.title} have been booked successfully.
         </p>
         <div className="bg-secondary/50 rounded-xl p-4 mb-6 text-left">
           <div className="grid grid-cols-2 gap-2 text-sm">
             <span className="text-muted-foreground">Movie:</span>
             <span className="text-foreground font-medium">{movie.title}</span>
             <span className="text-muted-foreground">Theater:</span>
             <span className="text-foreground font-medium">{theater.name}</span>
             <span className="text-muted-foreground">Show Time:</span>
             <span className="text-foreground font-medium">{showtime.show_time}</span>
             <span className="text-muted-foreground">Seats:</span>
             <span className="text-foreground font-medium">{seats.map((s) => s.label).join(", ")}</span>
             <span className="text-muted-foreground">Amount Paid:</span>
             <span className="text-primary font-bold">₹{totalAmount}</span>
           </div>
         </div>
         <Button onClick={onClose} className="w-full">
           Done
         </Button>
       </div>
     );
   }
 
   return (
     <>
       <div className="text-center mb-6">
         <CreditCard className="w-12 h-12 text-primary mx-auto mb-4" />
         <h3 className="text-lg font-bold text-foreground mb-2">Payment Details</h3>
         <p className="text-muted-foreground text-sm">
           This is a mock payment. Click "Pay Now" to simulate payment.
         </p>
       </div>
 
       <div className="bg-secondary/50 rounded-xl p-4 mb-6">
         <div className="flex justify-between text-sm text-muted-foreground mb-1">
           <span>{movie.title}</span>
           <span>{showtime.show_time}</span>
         </div>
         <div className="flex justify-between text-sm text-muted-foreground mb-1">
           <span>{theater.name}</span>
         </div>
         <div className="flex justify-between text-sm text-muted-foreground mb-2">
           <span>Seats: {seats.map((s) => s.label).join(", ")}</span>
           <span>Today</span>
         </div>
         <div className="border-t border-border pt-2 mt-2 flex justify-between text-lg font-bold text-foreground">
           <span>Total</span>
           <span className="text-primary">₹{totalAmount}</span>
         </div>
       </div>
 
       <div className="flex gap-3">
         <Button variant="outline" onClick={onBack} className="flex-1">
           Back
         </Button>
         <Button onClick={onPay} className="flex-1">
           Pay Now
         </Button>
       </div>
     </>
   );
 };
 
 export default PaymentStep;