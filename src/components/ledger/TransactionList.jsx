import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";
import { useAuth } from "../../contexts/AuthContext";
import { ArrowUpRight, ArrowDownLeft, Loader2 } from "lucide-react";

export default function TransactionList({ customerId }) {
  const { currentUser } = useAuth();
  
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', currentUser?.uid, customerId],
    queryFn: () => firestoreService.getCustomerTransactions(currentUser?.uid, customerId),
    enabled: !!currentUser?.uid && !!customerId
  });
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
      <h2 className="text-base font-semibold text-heading mb-6">
        Transaction History
      </h2>

      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[1.125rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 dark:before:via-slate-700 before:to-transparent">
        {isLoading ? (
          <div className="text-center py-8 relative z-10 bg-card flex justify-center">
            <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
          </div>
        ) : (
          transactions.map((transaction) => {
            const isCredit = transaction.type === "Credit";
            
            return (
              <div key={transaction.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                
                {/* Icon */}
                <div className={`flex items-center justify-center w-9 h-9 rounded-full border-4 border-white dark:border-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${isCredit ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-500' : 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-500'}`}>
                  {isCredit ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                </div>
                
                {/* Card */}
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-white dark:bg-slate-800/50 border border-border rounded-xl p-4 shadow-sm group-hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-heading text-sm">{transaction.note || transaction.type}</h3>
                    <span className={`font-bold ${isCredit ? 'text-red-600 dark:text-red-500' : 'text-green-600 dark:text-green-500'}`}>
                      {isCredit ? '+' : '-'}₹{transaction.amount}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-body pt-1">
                    <span>{transaction.date}</span>
                    <span className="font-medium bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-border px-2 py-0.5 rounded-md">{transaction.type}</span>
                  </div>
                </div>
              </div>
            )
          })
        )}
        {!isLoading && transactions.length === 0 && (
          <div className="text-center text-body text-sm py-8 relative z-10 bg-card">
            No transactions found for this customer.
          </div>
        )}
      </div>
    </div>
  );
}