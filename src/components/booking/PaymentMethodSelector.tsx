 import { CreditCard, Smartphone, Building2 } from "lucide-react";
 
 export type PaymentMethod = "credit_card" | "debit_card" | "upi";
 
 interface PaymentMethodSelectorProps {
   selected: PaymentMethod;
   onSelect: (method: PaymentMethod) => void;
 }
 
 const paymentMethods: { id: PaymentMethod; label: string; icon: React.ElementType; description: string }[] = [
   {
     id: "credit_card",
     label: "Credit Card",
     icon: CreditCard,
     description: "Visa, Mastercard, Amex",
   },
   {
     id: "debit_card",
     label: "Debit Card",
     icon: Building2,
     description: "All major banks",
   },
   {
     id: "upi",
     label: "UPI",
     icon: Smartphone,
     description: "Google Pay, PhonePe, Paytm",
   },
 ];
 
 const PaymentMethodSelector = ({ selected, onSelect }: PaymentMethodSelectorProps) => {
   return (
     <div className="space-y-3">
       <label className="text-sm font-medium text-foreground">Select Payment Method</label>
       <div className="space-y-2">
         {paymentMethods.map((method) => {
           const Icon = method.icon;
           const isSelected = selected === method.id;
 
           return (
             <button
               key={method.id}
               onClick={() => onSelect(method.id)}
               className={`
                 w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left
                 ${isSelected
                   ? "border-primary bg-primary/10"
                   : "border-border bg-card hover:border-primary/50"
                 }
               `}
             >
               <div
                 className={`
                   w-10 h-10 rounded-lg flex items-center justify-center
                   ${isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}
                 `}
               >
                 <Icon className="w-5 h-5" />
               </div>
               <div className="flex-1">
                 <p className="font-medium text-foreground">{method.label}</p>
                 <p className="text-xs text-muted-foreground">{method.description}</p>
               </div>
               <div
                 className={`
                   w-5 h-5 rounded-full border-2 flex items-center justify-center
                   ${isSelected ? "border-primary" : "border-muted-foreground/30"}
                 `}
               >
                 {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
               </div>
             </button>
           );
         })}
       </div>
     </div>
   );
 };
 
 export default PaymentMethodSelector;