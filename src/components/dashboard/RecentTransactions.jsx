import { ArrowUpRight, ArrowDownRight, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";

export default function RecentTransactions() {
  const { currentUser } = useAuth();

  const { data: customers = [] } = useQuery({
    queryKey: ['customers', currentUser?.uid],
    queryFn: () => firestoreService.getCustomers(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', currentUser?.uid],
    queryFn: () => firestoreService.getTransactions(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  // Get top 5 most recent transactions
  const recentTransactions = transactions.slice(0, 5);

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : "Unknown";
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-4 sm:p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <h2 className="text-sm sm:text-base font-semibold text-heading">Recent Transactions</h2>
        <button className="text-xs sm:text-sm font-medium text-primary-600 hover:text-primary-700">View All</button>
      </div>

      <div className="flex-1 space-y-3 sm:space-y-4">
        {isLoading ? (
          <div className="flex justify-center items-center h-full pb-8">
            <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
          </div>
        ) : recentTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full space-y-3 pb-8 text-center px-4">
            <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
              <span className="text-xl">📝</span>
            </div>
            <div>
              <p className="text-sm font-medium text-heading">No transactions yet</p>
              <p className="text-xs text-body mt-1">Your recent activity will appear here once you log a payment or credit.</p>
            </div>
          </div>
        ) : (
          recentTransactions.map((item, index) => {
            const isCredit = item.type === "Credit";
            const customerName = getCustomerName(item.customerId);
            
            return (
              <div key={item.id || index} className="flex items-center justify-between group">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-100 flex items-center justify-center text-heading font-semibold text-xs sm:text-sm">
                    {customerName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-heading group-hover:text-primary-600 transition-colors">
                      {customerName}
                    </h3>
                    <p className="text-[10px] sm:text-xs text-body">
                      {item.date}
                    </p>
                  </div>
                </div>

                <div className={`flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-semibold ${isCredit ? 'text-red-600' : 'text-green-600'}`}>
                  {isCredit ? <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4" /> : <ArrowDownRight className="w-3 h-3 sm:w-4 sm:h-4" />}
                  {isCredit ? '-' : '+'}₹{item.amount}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}