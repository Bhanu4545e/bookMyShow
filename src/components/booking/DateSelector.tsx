 import { format, addDays, isSameDay } from "date-fns";
 import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
 
 interface DateSelectorProps {
   selectedDate: Date;
   onSelectDate: (date: Date) => void;
 }
 
 const DateSelector = ({ selectedDate, onSelectDate }: DateSelectorProps) => {
   // Generate next 7 days
   const dates = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));
 
   return (
     <div className="mb-6">
       <label className="text-sm font-medium text-foreground mb-3 block">
         Select Date
       </label>
       <ScrollArea className="w-full whitespace-nowrap">
         <div className="flex gap-2 pb-2">
           {dates.map((date) => {
             const isSelected = isSameDay(date, selectedDate);
             const isToday = isSameDay(date, new Date());
 
             return (
               <button
                 key={date.toISOString()}
                 onClick={() => onSelectDate(date)}
                 className={`
                   flex flex-col items-center justify-center min-w-[70px] px-4 py-3 rounded-xl transition-all border
                   ${isSelected
                     ? "bg-primary text-primary-foreground border-primary"
                     : "bg-card border-border hover:border-primary/50 hover:bg-secondary"
                   }
                 `}
               >
                 <span className="text-xs uppercase opacity-80">
                   {isToday ? "Today" : format(date, "EEE")}
                 </span>
                 <span className="text-lg font-bold">{format(date, "d")}</span>
                 <span className="text-xs opacity-80">{format(date, "MMM")}</span>
               </button>
             );
           })}
         </div>
         <ScrollBar orientation="horizontal" />
       </ScrollArea>
     </div>
   );
 };
 
 export default DateSelector;