import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Minus, Plus, Calendar, Clock, CreditCard, Loader2, CheckCircle } from "lucide-react";
import { Movie } from "@/hooks/useMovies";
import { useBookings } from "@/hooks/useBookings";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface BookingModalProps {
  movie: Movie;
  isOpen: boolean;
  onClose: () => void;
}

const SHOW_TIMES = ["10:00 AM", "1:30 PM", "4:00 PM", "7:30 PM", "10:00 PM"];

const BookingModal = ({ movie, isOpen, onClose }: BookingModalProps) => {
  const [seats, setSeats] = useState(1);
  const [selectedTime, setSelectedTime] = useState(SHOW_TIMES[2]);
  const [step, setStep] = useState<"select" | "payment" | "processing" | "success">("select");
  const { user } = useAuth();
  const { createBooking, processPayment } = useBookings();
  const { toast } = useToast();
  const navigate = useNavigate();

  const totalAmount = seats * movie.ticket_price;

  const handleBook = async () => {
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

    setStep("payment");
  };

  const handlePayment = async () => {
    setStep("processing");

    const { data: booking, error } = await createBooking(
      movie.id,
      seats,
      totalAmount,
      selectedTime
    );

    if (error || !booking) {
      toast({
        variant: "destructive",
        title: "Booking Failed",
        description: error?.message || "Failed to create booking. Please try again.",
      });
      setStep("select");
      return;
    }

    const paymentSuccess = await processPayment(booking.id);

    if (paymentSuccess) {
      setStep("success");
    } else {
      toast({
        variant: "destructive",
        title: "Payment Failed",
        description: "Payment processing failed. Please try again.",
      });
      setStep("select");
    }
  };

  const handleClose = () => {
    setStep("select");
    setSeats(1);
    setSelectedTime(SHOW_TIMES[2]);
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
      <div className="relative bg-card border border-border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="relative h-40">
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
          {step === "select" && (
            <>
              {/* Show Times */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-3">
                  <Clock className="w-4 h-4" />
                  Select Show Time
                </label>
                <div className="flex flex-wrap gap-2">
                  {SHOW_TIMES.map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedTime === time
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-foreground hover:bg-muted"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seats */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-3">
                  <Calendar className="w-4 h-4" />
                  Number of Seats
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSeats(Math.max(1, seats - 1))}
                    className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground hover:bg-muted transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-2xl font-bold text-foreground w-12 text-center">
                    {seats}
                  </span>
                  <button
                    onClick={() => setSeats(Math.min(10, seats + 1))}
                    className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground hover:bg-muted transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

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

              <Button onClick={handleBook} className="w-full" size="lg">
                Proceed to Payment
              </Button>
            </>
          )}

          {step === "payment" && (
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
                  <span>{selectedTime}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>{seats} seat(s)</span>
                  <span>Today</span>
                </div>
                <div className="border-t border-border pt-2 mt-2 flex justify-between text-lg font-bold text-foreground">
                  <span>Total</span>
                  <span className="text-primary">₹{totalAmount}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep("select")}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button onClick={handlePayment} className="flex-1">
                  Pay Now
                </Button>
              </div>
            </>
          )}

          {step === "processing" && (
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
              <h3 className="text-lg font-bold text-foreground mb-2">Processing Payment...</h3>
              <p className="text-muted-foreground text-sm">
                Please wait while we confirm your booking.
              </p>
            </div>
          )}

          {step === "success" && (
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
                  <span className="text-muted-foreground">Show Time:</span>
                  <span className="text-foreground font-medium">{selectedTime}</span>
                  <span className="text-muted-foreground">Seats:</span>
                  <span className="text-foreground font-medium">{seats}</span>
                  <span className="text-muted-foreground">Amount Paid:</span>
                  <span className="text-primary font-bold">₹{totalAmount}</span>
                </div>
              </div>
              <Button onClick={handleClose} className="w-full">
                Done
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
