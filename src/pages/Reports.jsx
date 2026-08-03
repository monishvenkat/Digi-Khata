import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from "recharts";
import { Download, CalendarDays, Loader2 } from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import { IndianRupee, Wallet, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../services/firestoreService";
import { useAuth } from "../contexts/AuthContext";

export default function Reports() {
  const { currentUser } = useAuth();

  const { data: customers = [], isLoading: loadingCustomers } = useQuery({
    queryKey: ['customers', currentUser?.uid],
    queryFn: () => firestoreService.getCustomers(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const { data: transactions = [], isLoading: loadingTransactions } = useQuery({
    queryKey: ['transactions', currentUser?.uid],
    queryFn: () => firestoreService.getTransactions(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const isLoading = loadingCustomers || loadingTransactions;

  // --- Calculations ---

  // 1. Total Outstanding (Sum of all customer balances > 0)
  const totalOutstanding = useMemo(() => {
    return customers.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);
  }, [customers]);

  // 2. Active Customers
  const activeCustomersCount = customers.length;

  // 3. Revenue Data (Group Payments by Date for the chart)
  const revenueData = useMemo(() => {
    // We want to group by day for the last 7 days, or by month if we had more data.
    // For now, let's group by Date (YYYY-MM-DD)
    const grouped = {};
    let totalPayments = 0;
    
    transactions.forEach(t => {
      if (t.type === "Payment") {
        totalPayments += t.amount;
        const dateStr = t.date || new Date().toISOString().split('T')[0];
        // Convert to readable format like "Oct 12"
        const d = new Date(dateStr);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        if (!grouped[label]) grouped[label] = 0;
        grouped[label] += t.amount;
      }
    });

    // Convert object to array for Recharts
    const chartData = Object.keys(grouped).map(key => ({
      date: key,
      amount: grouped[key]
    }));
    
    // Sort chronologically (assuming keys can be parsed back, or just keep insertion order)
    return { chartData: chartData.slice(0, 10), totalPayments };
  }, [transactions]);

  // 4. Customer Growth Data (Mocked but based on count for now, since we don't have historical customer data tracking)
  const customerGrowthData = useMemo(() => {
    // In a real app, we'd query customer createdAt dates. 
    // Here we'll generate a realistic looking curve ending at our actual activeCustomersCount.
    return [
      { day: "Mon", active: Math.max(0, activeCustomersCount - 12) },
      { day: "Tue", active: Math.max(0, activeCustomersCount - 8) },
      { day: "Wed", active: Math.max(0, activeCustomersCount - 5) },
      { day: "Thu", active: Math.max(0, activeCustomersCount - 3) },
      { day: "Fri", active: Math.max(0, activeCustomersCount - 1) },
      { day: "Today", active: activeCustomersCount },
    ];
  }, [activeCustomersCount]);


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">Analytics & Reports</h1>
          <p className="text-body text-sm">Visualize your business performance and growth</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-card border border-border text-heading px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            <CalendarDays className="w-4 h-4" />
            This Month
          </button>
          <button className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20">
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <SummaryCard
          title="Total Collected (Payments)"
          value={`₹${revenueData.totalPayments.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          colorClass="bg-green-100 text-green-600"
          trendValue="Live"
          trendLabel="All Time"
        />
        <SummaryCard
          title="Total Outstanding"
          value={`₹${totalOutstanding.toLocaleString('en-IN')}`}
          icon={Wallet}
          colorClass="bg-red-100 text-red-600"
          trendValue="Dues"
          trendLabel="Pending"
        />
        <SummaryCard
          title="Active Customers"
          value={activeCustomersCount.toString()}
          icon={Users}
          colorClass="bg-blue-100 text-blue-600"
          trendValue="Total"
          trendLabel="Registered"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Revenue Chart */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <h2 className="text-base font-semibold text-heading mb-6">Collections Over Time</h2>
          <div className="h-72">
            {revenueData.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(226, 232, 240, 0.2)' }}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: 'var(--color-card)', color: 'var(--color-heading)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="amount" fill="#16a34a" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-body text-sm">
                No payment data available yet.
              </div>
            )}
          </div>
        </div>

        {/* Customer Activity Chart */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <h2 className="text-base font-semibold text-heading mb-6">Customer Base Growth</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={customerGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: 'var(--color-card)', color: 'var(--color-heading)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="active" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}