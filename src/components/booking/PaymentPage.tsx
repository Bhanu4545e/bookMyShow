 import { useState } from "react";
 import { Loader2, CheckCircle, ArrowLeft, Shield, Lock } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { Movie } from "@/hooks/useMovies";
 import { Theater, Showtime } from "@/hooks/useTheaters";
 import PaymentMethodSelector, { PaymentMethod } from "./PaymentMethodSelector";
 import { format } from "date-fns";
 
 interface PaymentPageProps {
   movie: Movie;
   theater: Theater;
   showtime: Showtime;
   selectedDate: Date;
   seats: { row: number; seat: number; label: string }[];
   totalAmount: number;
   step: "payment" | "processing" | "success";
   onPay: (method: PaymentMethod) => void;
   onBack: () => void;
   onClose: () => void;
 }
 
 const PaymentPage = ({
   movie,
   theater,
   showtime,
   selectedDate,
   seats,
   totalAmount,
   step,
   onPay,
   onBack,
   onClose,
 }: PaymentPageProps) => {
   const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
   const [cardNumber, setCardNumber] = useState("");
   const [expiry, setExpiry] = useState("");
   const [cvv, setCvv] = useState("");
   const [upiId, setUpiId] = useState("");
 
   if (step === "processing") {
     return (
       <div className="text-center py-12">
         <Loader2 className="w-16 h-16 text-primary mx-auto mb-6 animate-spin" />
         <h3 className="text-xl font-bold text-foreground mb-2">Processing Payment...</h3>
         <p className="text-muted-foreground">
           Please wait while we confirm your payment.
         </p>
         <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
           <Lock className="w-4 h-4" />
           <span>Secure payment processing</span>
         </div>
       </div>
     );
   }
 
   if (step === "success") {
     return (
       <div className="text-center py-8">
         <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
           <CheckCircle className="w-12 h-12 text-green-500" />
         </div>
         <h3 className="text-2xl font-bold text-foreground mb-2">Booking Confirmed!</h3>
         <p className="text-muted-foreground mb-8">
           Your tickets have been booked successfully.
         </p>
 
         {/* Booking Receipt */}
         <div className="bg-gradient-to-br from-primary/10 to-secondary/50 rounded-2xl p-6 mb-6 text-left border border-primary/20">
           <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
             <div>
               <p className="text-xs text-muted-foreground uppercase tracking-wide">Booking ID</p>
               <p className="text-sm font-mono text-foreground">{`BMS${Date.now().toString().slice(-8)}`}</p>
             </div>
             <div className="text-right">
               <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
               <span className="inline-flex items-center gap-1 text-green-500 text-sm font-medium">
                 <CheckCircle className="w-3 h-3" />
                 Confirmed
               </span>
             </div>
           </div>
 
           <div className="space-y-3">
             <div className="flex justify-between text-sm">
               <span className="text-muted-foreground">Movie</span>
               <span className="text-foreground font-medium">{movie.title}</span>
             </div>
             <div className="flex justify-between text-sm">
               <span className="text-muted-foreground">Theater</span>
               <span className="text-foreground font-medium">{theater.name}</span>
             </div>
             <div className="flex justify-between text-sm">
               <span className="text-muted-foreground">Date & Time</span>
               <span className="text-foreground font-medium">
                 {format(selectedDate, "EEE, d MMM")} • {showtime.show_time}
               </span>
             </div>
             <div className="flex justify-between text-sm">
               <span className="text-muted-foreground">Seats</span>
               <span className="text-foreground font-medium">{seats.map((s) => s.label).join(", ")}</span>
             </div>
             <div className="flex justify-between text-sm pt-3 border-t border-border">
               <span className="text-muted-foreground">Amount Paid</span>
               <span className="text-primary font-bold text-lg">₹{totalAmount}</span>
             </div>
           </div>
         </div>
 
         <p className="text-xs text-muted-foreground mb-6">
           📧 A confirmation email has been sent to your registered email address.
         </p>
 
         <Button onClick={onClose} className="w-full" size="lg">
           Done
         </Button>
       </div>
     );
   }
 
   return (
     <div className="space-y-6">
       {/* Header */}
       <div className="flex items-center gap-3">
         <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
           <ArrowLeft className="w-4 h-4" />
         </Button>
         <div>
           <h2 className="text-lg font-bold text-foreground">Complete Payment</h2>
           <p className="text-sm text-muted-foreground">Secure checkout</p>
         </div>
       </div>
 
       {/* Booking Summary */}
       <div className="bg-secondary/30 rounded-xl p-4 border border-border">
         <div className="flex gap-4 mb-3">
           <img
             src={movie.poster_url || ""}
             alt={movie.title}
             className="w-16 h-24 rounded-lg object-cover"
           />
           <div className="flex-1">
             <h3 className="font-semibold text-foreground">{movie.title}</h3>
             <p className="text-sm text-muted-foreground">{theater.name}</p>
             <p className="text-sm text-muted-foreground">
               {format(selectedDate, "EEE, d MMM")} • {showtime.show_time}
             </p>
             <p className="text-sm text-primary font-medium mt-1">
               {seats.length} ticket{seats.length > 1 ? "s" : ""}: {seats.map((s) => s.label).join(", ")}
             </p>
           </div>
         </div>
         <div className="flex justify-between items-center pt-3 border-t border-border">
           <span className="text-muted-foreground">Total Amount</span>
           <span className="text-xl font-bold text-primary">₹{totalAmount}</span>
         </div>
       </div>
 
       {/* Payment Methods */}
       <PaymentMethodSelector selected={paymentMethod} onSelect={setPaymentMethod} />
 
       {/* Payment Form */}
       <div className="space-y-4">
         {(paymentMethod === "credit_card" || paymentMethod === "debit_card") && (
           <>
             <div>
               <label className="text-sm text-muted-foreground mb-1.5 block">Card Number</label>
               <Input
                 placeholder="1234 5678 9012 3456"
                 value={cardNumber}
                 onChange={(e) => setCardNumber(e.target.value)}
                 maxLength={19}
               />
             </div>
             <div className="grid grid-cols-2 gap-3">
               <div>
                 <label className="text-sm text-muted-foreground mb-1.5 block">Expiry Date</label>
                 <Input
                   placeholder="MM/YY"
                   value={expiry}
                   onChange={(e) => setExpiry(e.target.value)}
                   maxLength={5}
                 />
               </div>
               <div>
                 <label className="text-sm text-muted-foreground mb-1.5 block">CVV</label>
                 <Input
                   placeholder="123"
                   value={cvv}
                   onChange={(e) => setCvv(e.target.value)}
                   maxLength={4}
                   type="password"
                 />
               </div>
             </div>
           </>
         )}
 
         {paymentMethod === "upi" && (
           <div>
             <label className="text-sm text-muted-foreground mb-1.5 block">UPI ID</label>
             <Input
               placeholder="yourname@upi"
               value={upiId}
               onChange={(e) => setUpiId(e.target.value)}
             />
             <p className="text-xs text-muted-foreground mt-2">
               Enter your UPI ID linked to Google Pay, PhonePe, Paytm, etc.
             </p>
           </div>
         )}
       </div>
 
       {/* Security Badge */}
       <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground py-2">
         <Shield className="w-4 h-4 text-green-500" />
         <span>Your payment information is encrypted and secure</span>
       </div>
 
       {/* Pay Button */}
       <Button
         onClick={() => onPay(paymentMethod)}
         className="w-full"
         size="lg"
       >
         Pay ₹{totalAmount}
       </Button>
     </div>
   );
 };
 
 export default PaymentPage;