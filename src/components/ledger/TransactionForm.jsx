import { useState } from "react";
import { ArrowUpRight, ArrowDownLeft, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";

export default function TransactionForm({ onClose, initialMode = "credit", customerId = null }) {
  const [mode, setMode] = useState(initialMode); // "credit" or "payment"
  
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(customerId || "");

  const { currentUser } = useAuth();
  const queryClient = useQueryClient();

  // Fetch customers for the dropdown
  const { data: customers = [] } = useQuery({
    queryKey: ['customers', currentUser?.uid],
    queryFn: () => firestoreService.getCustomers(currentUser?.uid),
    enabled: !!currentUser?.uid && !customerId // Only fetch if we need the dropdown
  });

  const mutation = useMutation({
    mutationFn: (newTransaction) => firestoreService.addTransaction(currentUser.uid, newTransaction),
    onSuccess: () => {
      // Invalidate relevant queries to trigger UI refresh
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['customer'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      onClose();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCustomer) return alert("Please select a customer");

    mutation.mutate({
      customerId: selectedCustomer,
      type: mode === "credit" ? "Credit" : "Payment",
      amount,
      note,
      date
    });
  };

  return (
    <div className="space-y-5">
      {/* Mode Toggle */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        <button
          onClick={() => setMode("credit")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === "credit" ? "bg-white dark:bg-slate-700 text-red-600 shadow-sm" : "text-slate-500 hover:text-heading"
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
          Give Credit
        </button>
        <button
          onClick={() => setMode("payment")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === "payment" ? "bg-white dark:bg-slate-700 text-green-600 shadow-sm" : "text-slate-500 hover:text-heading"
          }`}
        >
          <ArrowDownLeft className="w-4 h-4" />
          Receive Payment
        </button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Customer Select */}
        <div>
          <label className="block text-sm font-medium text-heading mb-1.5">Customer</label>
          <select 
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            className={`w-full border border-border rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all ${customerId ? 'bg-slate-100 dark:bg-slate-900/50 text-slate-500 cursor-not-allowed' : 'bg-white dark:bg-slate-800'}`}
            disabled={!!customerId}
            required
          >
            <option value="" disabled>Select a customer...</option>
            {customerId ? (
              <option value={customerId}>Pre-selected Customer</option>
            ) : (
              customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))
            )}
          </select>
          {customerId && <p className="text-xs text-slate-400 mt-1">Customer is pre-selected for this ledger.</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-heading mb-1.5">Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="1"
                required
                className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-border rounded-xl text-sm text-heading placeholder-body outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
              />
            </div>
          </div>

          {/* Date (Editable) */}
          <div>
            <label className="block text-sm font-medium text-heading mb-1.5">Date</label>
            <input 
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-border rounded-xl text-sm text-heading outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
            />
          </div>
        </div>

        {/* Note / Details */}
        <div>
          <label className="block text-sm font-medium text-heading mb-1.5">
            {mode === "credit" ? "Items / Purchase Details" : "Note (Optional)"}
          </label>
          <textarea 
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={mode === "credit" ? "e.g. Rice, Oil, Sugar" : "e.g. Cash, UPI, Bank Transfer"}
            required={mode === "credit"}
            className="w-full bg-white dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-sm text-heading placeholder-body outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all resize-none"
          ></textarea>
        </div>

        {/* Actions */}
        <div className="pt-4 flex items-center justify-end gap-3 border-t border-border mt-6">
          <button 
            type="button" 
            onClick={onClose}
            disabled={mutation.isPending}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-heading hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            type="submit"
            disabled={mutation.isPending}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-colors shadow-sm disabled:opacity-70 flex items-center gap-2 ${
              mode === "credit" ? "bg-red-600 hover:bg-red-700 shadow-red-500/20" : "bg-green-600 hover:bg-green-700 shadow-green-500/20"
            }`}
          >
            {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            {mutation.isPending ? "Saving..." : (mode === "credit" ? "Save Purchase" : "Save Payment")}
          </button>
        </div>
      </form>
    </div>
  );
}
