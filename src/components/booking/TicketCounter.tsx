 import { Minus, Plus } from "lucide-react";
 
 interface TicketCounterProps {
   count: number;
   onCountChange: (count: number) => void;
   minCount?: number;
   maxCount?: number;
 }
 
 const TicketCounter = ({
   count,
   onCountChange,
   minCount = 1,
   maxCount = 10,
 }: TicketCounterProps) => {
   return (
     <div className="flex items-center gap-4">
       <button
         onClick={() => onCountChange(Math.max(minCount, count - 1))}
         disabled={count <= minCount}
         className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
       >
         <Minus className="w-4 h-4" />
       </button>
       <span className="text-2xl font-bold text-foreground w-12 text-center">
         {count}
       </span>
       <button
         onClick={() => onCountChange(Math.min(maxCount, count + 1))}
         disabled={count >= maxCount}
         className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
       >
         <Plus className="w-4 h-4" />
       </button>
     </div>
   );
 };
 
 export default TicketCounter;