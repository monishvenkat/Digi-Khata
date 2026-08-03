import { useState } from "react";
import { useParams } from "react-router-dom";
import CustomerHeader from "../components/ledger/CustomerHeader";
import TransactionList from "../components/ledger/TransactionList";
import AIRecommendations from "../components/ledger/AIRecommendations";
import { firestoreService } from "../services/firestoreService";
import { useAuth } from "../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Modal from "../components/ui/Modal";
import TransactionForm from "../components/ledger/TransactionForm";

export default function CustomerDetails() {
  const { id } = useParams();
  const [modalMode, setModalMode] = useState(null); // 'credit' or 'payment'
  const { currentUser } = useAuth();

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', currentUser?.uid, id],
    queryFn: () => firestoreService.getCustomer(currentUser?.uid, id),
    enabled: !!currentUser?.uid && !!id
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500 text-lg">
          Customer not found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <CustomerHeader 
        customer={customer} 
        onAddCredit={() => setModalMode('credit')}
        onReceivePayment={() => setModalMode('payment')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TransactionList customerId={customer.id} />
        </div>
        <div className="lg:col-span-1">
          <AIRecommendations customer={customer} />
        </div>
      </div>

      <Modal
        open={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={modalMode === "credit" ? "Log Purchase (Give Credit)" : "Record Payment"}
      >
        {modalMode && (
          <TransactionForm 
            onClose={() => setModalMode(null)} 
            initialMode={modalMode} 
            customerId={customer.id} 
          />
        )}
      </Modal>
    </div>
  );
}