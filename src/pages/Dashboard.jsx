import { useState } from "react";
import HeroSection from "../components/dashboard/HeroSection";
import DashboardStats from "../components/dashboard/DashboardStats";
import DashboardGrid from "../components/dashboard/DashboardGrid";
import QuickActions from "../components/dashboard/QuickActions";
import Modal from "../components/ui/Modal";
import TransactionForm from "../components/ledger/TransactionForm";
import CustomerForm from "../components/customers/CustomerForm";
import CollectionChart from "../components/dashboard/CollectionChart";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import AIInsights from "../components/dashboard/AIInsights";

export default function Dashboard() {
  const [transactionModalMode, setTransactionModalMode] = useState(null); // 'credit' or 'payment'
  const [showCustomerModal, setShowCustomerModal] = useState(false);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <HeroSection />
      <DashboardStats />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-12">
        {/* Row 1 */}
        <div className="lg:col-span-2">
          <QuickActions 
            onAddCredit={() => setTransactionModalMode("credit")}
            onAddPayment={() => setTransactionModalMode("payment")}
            onAddCustomer={() => setShowCustomerModal(true)}
          />
        </div>
        <div className="lg:col-span-1">
          <AIInsights />
        </div>

        {/* Row 2 */}
        <div className="lg:col-span-2">
          <CollectionChart />
        </div>
        <div className="lg:col-span-1">
          <RecentTransactions />
        </div>
      </div>

      <Modal
        open={transactionModalMode !== null}
        onClose={() => setTransactionModalMode(null)}
        title={transactionModalMode === "credit" ? "Log Purchase (Give Credit)" : "Record Payment"}
      >
        {transactionModalMode && (
          <TransactionForm 
            onClose={() => setTransactionModalMode(null)} 
            initialMode={transactionModalMode} 
          />
        )}
      </Modal>

      <Modal
        open={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        title="Add New Customer"
      >
        <CustomerForm onClose={() => setShowCustomerModal(false)} />
      </Modal>
    </div>
  );
}