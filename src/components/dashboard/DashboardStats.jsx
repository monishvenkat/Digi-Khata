import {
  Users,
  Wallet,
  IndianRupee,
  BookOpen,
} from "lucide-react";

import SummaryCard from "./SummaryCard";

import { useAuth } from "../../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";

export default function DashboardStats() {
  const { currentUser } = useAuth();

  const { data: customers = [] } = useQuery({
    queryKey: ['customers', currentUser?.uid],
    queryFn: () => firestoreService.getCustomers(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions', currentUser?.uid],
    queryFn: () => firestoreService.getTransactions(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  // Calculate stats
  const totalCustomers = customers.length;
  const totalOutstanding = customers.reduce((sum, c) => sum + (c.balance || 0), 0);
  const customersWithDues = customers.filter(c => (c.balance || 0) > 0).length;

  // Today's stats
  const today = new Date().toISOString().split("T")[0];
  const todaysTransactions = transactions.filter(t => t.date === today);
  
  const todaysCollection = todaysTransactions
    .filter(t => t.type === "Payment")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
    
  const todaysCredit = todaysTransactions
    .filter(t => t.type === "Credit")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
      <SummaryCard
        title="Customers"
        value={totalCustomers.toString()}
        icon={Users}
        colorClass="bg-blue-100 text-blue-600"
        trendValue="Active"
        trendLabel="Total"
      />

      <SummaryCard
        title="Outstanding"
        value={`₹${totalOutstanding}`}
        icon={Wallet}
        colorClass="bg-red-100 text-red-600"
        trendValue={customersWithDues.toString()}
        trendLabel="Pending Accounts"
      />

      <SummaryCard
        title="Today's Collection"
        value={`₹${todaysCollection}`}
        icon={IndianRupee}
        colorClass="bg-green-100 text-green-600"
        trendValue=""
        trendLabel="Received Today"
      />

      <SummaryCard
        title="Today's Credit"
        value={`₹${todaysCredit}`}
        icon={BookOpen}
        colorClass="bg-yellow-100 text-yellow-600"
        trendValue=""
        trendLabel="Given Today"
      />
    </div>
  );
}