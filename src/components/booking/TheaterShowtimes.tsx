 import { MapPin, Clock } from "lucide-react";
 import { Showtime, Theater } from "@/hooks/useTheaters";
 import { Skeleton } from "@/components/ui/skeleton";
 
 interface TheaterShowtimesProps {
   movieTitle: string;
   showtimesByTheater: Record<string, { theater: Theater; showtimes: Showtime[] }>;
   loading: boolean;
   onSelectShowtime: (showtime: Showtime, theater: Theater) => void;
 }
 
 const TheaterShowtimes = ({
   movieTitle,
   showtimesByTheater,
   loading,
   onSelectShowtime,
 }: TheaterShowtimesProps) => {
   if (loading) {
     return (
       <div className="space-y-4">
         <Skeleton className="h-8 w-3/4" />
         <Skeleton className="h-24 w-full" />
         <Skeleton className="h-24 w-full" />
       </div>
     );
   }
 
   const theaterEntries = Object.values(showtimesByTheater);
 
   if (theaterEntries.length === 0) {
     return (
       <div className="text-center py-8">
         <p className="text-muted-foreground">No showtimes available for this movie today.</p>
       </div>
     );
   }
 
   return (
     <div className="space-y-4">
       <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
         <MapPin className="w-5 h-5 text-primary" />
         Theaters Showing {movieTitle}
       </h2>
 
       <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
         {theaterEntries.map(({ theater, showtimes }) => (
           <div
             key={theater.id}
             className="bg-secondary/30 rounded-xl p-4 border border-border"
           >
             <div className="mb-3">
               <h3 className="font-semibold text-foreground">{theater.name}</h3>
               <p className="text-sm text-muted-foreground flex items-center gap-1">
                 <MapPin className="w-3 h-3" />
                 {theater.location}
               </p>
             </div>
 
             <div className="flex flex-wrap gap-2">
               {showtimes.map((st) => (
                 <button
                   key={st.id}
                   onClick={() => onSelectShowtime(st, theater)}
                   className="px-4 py-2 rounded-lg text-sm font-medium transition-all bg-card border border-primary/30 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary flex items-center gap-2"
                 >
                   <Clock className="w-3 h-3" />
                   {st.show_time}
                 </button>
               ))}
             </div>
           </div>
         ))}
       </div>
     </div>
   );
 };
 
 export default TheaterShowtimes;