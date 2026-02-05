 import { useState, useEffect } from "react";
 import { Theater, SeatReservation } from "@/hooks/useTheaters";
 import { Skeleton } from "@/components/ui/skeleton";
 import { Button } from "@/components/ui/button";
 import { ArrowLeft } from "lucide-react";
 
 interface SeatSelectionProps {
   theater: Theater;
   showtimeId: string;
   maxSeats: number;
   reservedSeats: SeatReservation[];
   loading: boolean;
   onSelectSeats: (seats: { row: number; seat: number; label: string }[]) => void;
   onBack: () => void;
 }
 
 const SeatSelection = ({
   theater,
   showtimeId,
   maxSeats,
   reservedSeats,
   loading,
   onSelectSeats,
   onBack,
 }: SeatSelectionProps) => {
   const [selectedSeats, setSelectedSeats] = useState<{ row: number; seat: number; label: string }[]>([]);
 
   // Create a set of reserved seat keys for quick lookup
   const reservedSeatKeys = new Set(
     reservedSeats.map((s) => `${s.row_number}-${s.seat_number}`)
   );
 
   const getRowLabel = (rowNum: number) => String.fromCharCode(64 + rowNum); // A, B, C...
 
   const handleSeatClick = (row: number, seat: number) => {
     const seatKey = `${row}-${seat}`;
     const label = `${getRowLabel(row)}${seat}`;
 
     if (reservedSeatKeys.has(seatKey)) return;
 
     const existing = selectedSeats.find((s) => s.row === row && s.seat === seat);
 
     if (existing) {
       setSelectedSeats(selectedSeats.filter((s) => !(s.row === row && s.seat === seat)));
     } else {
       if (selectedSeats.length >= maxSeats) {
         // Remove first selected and add new one
         setSelectedSeats([...selectedSeats.slice(1), { row, seat, label }]);
       } else {
         setSelectedSeats([...selectedSeats, { row, seat, label }]);
       }
     }
   };
 
   const isSeatSelected = (row: number, seat: number) =>
     selectedSeats.some((s) => s.row === row && s.seat === seat);
 
   const isSeatReserved = (row: number, seat: number) =>
     reservedSeatKeys.has(`${row}-${seat}`);
 
   if (loading) {
     return (
       <div className="space-y-4">
         <Skeleton className="h-8 w-1/2" />
         <Skeleton className="h-64 w-full" />
       </div>
     );
   }
 
   return (
     <div className="space-y-4">
       <div className="flex items-center gap-2">
         <Button variant="ghost" size="icon" onClick={onBack}>
           <ArrowLeft className="w-4 h-4" />
         </Button>
         <h2 className="text-lg font-bold text-foreground">Select Your Seats</h2>
       </div>
 
       <p className="text-sm text-muted-foreground">
         Select {maxSeats} seat{maxSeats > 1 ? "s" : ""} • {selectedSeats.length}/{maxSeats} selected
       </p>
 
       {/* Screen indicator */}
       <div className="relative py-4">
         <div className="w-3/4 mx-auto h-2 bg-gradient-to-r from-primary/20 via-primary to-primary/20 rounded-full" />
         <p className="text-xs text-center text-muted-foreground mt-2">SCREEN</p>
       </div>
 
       {/* Seat grid */}
       <div className="overflow-x-auto pb-4">
         <div className="flex flex-col items-center gap-1 min-w-fit">
           {Array.from({ length: theater.total_rows }, (_, rowIdx) => {
             const rowNum = rowIdx + 1;
             const rowLabel = getRowLabel(rowNum);
 
             return (
               <div key={rowNum} className="flex items-center gap-1">
                 <span className="w-6 text-xs text-muted-foreground text-right">
                   {rowLabel}
                 </span>
 
                 <div className="flex gap-1">
                   {Array.from({ length: theater.seats_per_row }, (_, seatIdx) => {
                     const seatNum = seatIdx + 1;
                     const reserved = isSeatReserved(rowNum, seatNum);
                     const selected = isSeatSelected(rowNum, seatNum);
 
                     // Add aisle gap after every 5 seats
                     const hasGap = seatNum % 5 === 0 && seatNum < theater.seats_per_row;
 
                     return (
                       <div key={seatNum} className="flex">
                         <button
                           onClick={() => handleSeatClick(rowNum, seatNum)}
                           disabled={reserved}
                           className={`
                             w-6 h-6 rounded text-[10px] font-medium transition-all flex items-center justify-center
                             ${reserved
                               ? "bg-muted text-muted-foreground cursor-not-allowed"
                               : selected
                                 ? "bg-primary text-primary-foreground"
                                 : "bg-card border-2 border-green-500 text-green-500 hover:bg-green-500/20"
                             }
                           `}
                         >
                           {seatNum}
                         </button>
                         {hasGap && <div className="w-2" />}
                       </div>
                     );
                   })}
                 </div>
 
                 <span className="w-6 text-xs text-muted-foreground">
                   {rowLabel}
                 </span>
               </div>
             );
           })}
         </div>
       </div>
 
       {/* Legend */}
       <div className="flex justify-center gap-6 py-2">
         <div className="flex items-center gap-2">
           <div className="w-5 h-5 rounded bg-card border-2 border-green-500" />
           <span className="text-xs text-muted-foreground">Available</span>
         </div>
         <div className="flex items-center gap-2">
           <div className="w-5 h-5 rounded bg-primary" />
           <span className="text-xs text-muted-foreground">Selected</span>
         </div>
         <div className="flex items-center gap-2">
           <div className="w-5 h-5 rounded bg-muted" />
           <span className="text-xs text-muted-foreground">Booked</span>
         </div>
       </div>
 
       {/* Selected seats summary */}
       {selectedSeats.length > 0 && (
         <div className="bg-secondary/30 rounded-lg p-3">
           <p className="text-sm text-muted-foreground">
             Selected: <span className="text-foreground font-medium">{selectedSeats.map((s) => s.label).join(", ")}</span>
           </p>
         </div>
       )}
 
       <Button
         onClick={() => onSelectSeats(selectedSeats)}
         disabled={selectedSeats.length !== maxSeats}
         className="w-full"
         size="lg"
       >
         {selectedSeats.length === maxSeats
           ? "Proceed to Payment"
           : `Select ${maxSeats - selectedSeats.length} more seat${maxSeats - selectedSeats.length > 1 ? "s" : ""}`}
       </Button>
     </div>
   );
 };
 
 export default SeatSelection;