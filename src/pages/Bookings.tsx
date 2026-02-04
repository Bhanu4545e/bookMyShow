import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, Ticket, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useBookings } from "@/hooks/useBookings";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";

const Bookings = () => {
  const { user, loading: authLoading } = useAuth();
  const { bookings, loading } = useBookings();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-foreground mb-8">My Bookings</h1>

          {bookings.length === 0 ? (
            <div className="text-center py-16">
              <Ticket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">No bookings yet</h2>
              <p className="text-muted-foreground mb-6">
                Start by booking tickets for your favorite movies!
              </p>
              <button
                onClick={() => navigate("/")}
                className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors"
              >
                Browse Movies
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-card border border-border rounded-xl overflow-hidden shadow-card"
                >
                  {/* Movie Poster */}
                  <div className="relative h-40">
                    <img
                      src={booking.movie?.poster_url || "/placeholder.svg"}
                      alt={booking.movie?.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                    <Badge
                      variant={booking.payment_status === "paid" ? "default" : "secondary"}
                      className="absolute top-3 right-3"
                    >
                      {booking.payment_status === "paid" ? "Confirmed" : booking.payment_status}
                    </Badge>
                  </div>

                  {/* Booking Details */}
                  <div className="p-4 space-y-4">
                    <h3 className="text-lg font-bold text-foreground">
                      {booking.movie?.title || "Unknown Movie"}
                    </h3>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{format(new Date(booking.booking_date), "EEEE, MMMM d, yyyy")}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>{booking.show_time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>PVR Cinemas, Mall Road</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground">{booking.seats} Seat(s)</p>
                        <p className="text-lg font-bold text-primary">₹{booking.total_amount}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Booking ID</p>
                        <p className="text-sm font-mono text-foreground">
                          {booking.id.slice(0, 8).toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Bookings;
