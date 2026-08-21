import { useState } from "react";
import { Search, Filter, ArrowUpRight, ArrowDownLeft, Loader2, Download } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../services/firestoreService";
import { generateGlobalLedgerPDF } from "../utils/pdfGenerator";

export default function Ledger() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const { currentUser } = useAuth();

  const { data: userProfile } = useQuery({
    queryKey: ['userProfile', currentUser?.uid],
    queryFn: () => firestoreService.getUserProfile(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const businessName = userProfile?.businessName || "Khata AI";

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

  // Map customer names into transactions for global view
  const detailedTransactions = transactions.map(t => {
    const customer = customers.find(c => c.id === t.customerId);
    return { ...t, customerName: customer ? customer.name : "Unknown" };
  }).filter(t => {
    const matchesSearch = t.customerName.toLowerCase().includes(search.toLowerCase()) || (t.note || "").toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === "Credit" && t.type !== "Credit") return false;
    if (filter === "Payment" && t.type !== "Payment") return false;
    return true;
  });

  const handleDownloadPDF = async () => {
    try {
      setIsGenerating(true);
      const doc = await generateGlobalLedgerPDF(detailedTransactions, businessName);
      doc.save(`Global_Ledger_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">Global Ledger</h1>
          <p className="text-body text-sm">Track all transactions across your business</p>
        </div>
        <button 
          onClick={handleDownloadPDF}
          disabled={isGenerating || detailedTransactions.length === 0}
          className="flex items-center gap-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 px-4 py-2 rounded-xl shadow-sm transition-colors disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span>Download PDF</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="bg-card border border-border rounded-2xl shadow-sm">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by customer or note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-border rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-heading placeholder-body"
            />
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <div className="relative flex items-center bg-slate-50 dark:bg-slate-800/50 border border-border rounded-xl overflow-hidden w-full sm:w-auto">
              <button 
                onClick={() => setFilter("All")}
                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium transition-colors ${filter === "All" ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'text-body hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              >
                All
              </button>
              <button 
                onClick={() => setFilter("Credit")}
                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium border-l border-border transition-colors ${filter === "Credit" ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-500' : 'text-body hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              >
                Credit
              </button>
              <button 
                onClick={() => setFilter("Payment")}
                className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium border-l border-border transition-colors ${filter === "Payment" ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-500' : 'text-body hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              >
                Payment
              </button>
            </div>
            <button className="p-2 border border-border rounded-xl text-body hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors hidden sm:flex justify-center w-full sm:w-auto">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Ledger List */}
        <div className="p-6">
          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[1.125rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-slate-700 before:to-transparent">
            {isLoading ? (
              <div className="flex justify-center items-center py-12 relative z-10 bg-card">
                <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
              </div>
            ) : (
              detailedTransactions.map((transaction) => {
                const isCredit = transaction.type === "Credit";
                
                return (
                  <div key={transaction.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    
                    {/* Icon */}
                    <div className={`flex items-center justify-center w-9 h-9 rounded-full border-4 border-white dark:border-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${isCredit ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-500' : 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-500'}`}>
                      {isCredit ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                    </div>
                    
                    {/* Card */}
                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-slate-50 dark:bg-slate-800/50 border border-border rounded-xl p-4 shadow-sm group-hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-heading text-sm">{transaction.customerName}</h3>
                          <p className="text-body text-xs mt-0.5">{transaction.note || transaction.type}</p>
                        </div>
                        <span className={`font-bold ${isCredit ? 'text-red-600 dark:text-red-500' : 'text-green-600 dark:text-green-500'}`}>
                          {isCredit ? '+' : '-'}₹{transaction.amount}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-body pt-2 border-t border-slate-200 dark:border-slate-700/50">
                        <span>{transaction.date}</span>
                        <span className="font-medium bg-white dark:bg-slate-800 border border-border px-2 py-0.5 rounded-md">{transaction.type}</span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
            
            {!isLoading && detailedTransactions.length === 0 && (
              <div className="text-center text-body py-12 relative z-10 bg-card">
                No transactions match your criteria.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
