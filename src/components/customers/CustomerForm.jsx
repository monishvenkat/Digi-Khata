import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";
import { useAuth } from "../../contexts/AuthContext";
import { Loader2 } from "lucide-react";

export default function CustomerForm({ onClose, initialData = null }) {
  const [name, setName] = useState(initialData?.name || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [balance, setBalance] = useState(initialData ? Math.abs(initialData.balance) : "");
  
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();
  
  const isEditing = !!initialData;

  const mutation = useMutation({
    mutationFn: (customerData) => {
      if (isEditing) {
        // Only allow changing name and phone, not balance (balance requires transactions)
        return firestoreService.updateCustomer(currentUser.uid, initialData.id, {
          name: customerData.name,
          phone: customerData.phone
        });
      }
      return firestoreService.addCustomer(currentUser.uid, customerData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      onClose();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate({
      name,
      phone,
      balance: balance || 0,
      lastTransaction: null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-heading mb-1.5">Customer Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ramesh Kumar"
          required
          className="w-full bg-white dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-sm text-heading placeholder-body outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-heading mb-1.5">Phone Number</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. 9876543210"
          required
          className="w-full bg-white dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-sm text-heading placeholder-body outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-heading mb-1.5">
          {isEditing ? "Current Balance (₹)" : "Opening Balance (₹)"}
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
          <input
            type="number"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            disabled={isEditing}
            placeholder="0"
            className={`w-full pl-8 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-border rounded-xl text-sm text-heading placeholder-body outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all ${isEditing ? 'opacity-70 cursor-not-allowed bg-slate-50 dark:bg-slate-900/50' : ''}`}
          />
        </div>
        {isEditing && (
          <p className="text-xs text-slate-500 mt-1.5">
            Balance can only be changed by adding transactions.
          </p>
        )}
      </div>

      <div className="pt-4 flex items-center justify-end gap-3 border-t border-border mt-6">
        <button
          type="button"
          onClick={onClose}
          disabled={mutation.isPending}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-heading hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 shadow-sm shadow-primary-500/20 disabled:opacity-70 transition-colors flex items-center gap-2"
        >
          {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {mutation.isPending ? "Saving..." : (isEditing ? "Save Changes" : "Save Customer")}
        </button>
      </div>
    </form>
  );
}