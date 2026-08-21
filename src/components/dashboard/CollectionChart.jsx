import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from "recharts";
import { useAuth } from "../../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";
import { Loader2 } from "lucide-react";

export default function CollectionChart() {
  const { currentUser } = useAuth();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', currentUser?.uid],
    queryFn: () => firestoreService.getTransactions(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  // Calculate chart data (last 7 days of payments)
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
    const dayName = d.toLocaleDateString("en-US", { weekday: 'short' });
    
    // Sum payments for this day
    const dayTotal = transactions
      .filter(t => t.date === dateStr && t.type === "Payment")
      .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
      
    chartData.push({ day: dayName, amount: dayTotal });
  }

  return (
    <div className="bg-card rounded-2xl border border-border p-4 sm:p-6 shadow-sm h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <h2 className="text-sm sm:text-base font-semibold text-heading">
          Collection Trend
        </h2>
        <select className="text-xs sm:text-sm bg-slate-50 border border-border rounded-lg px-2 py-1 outline-none text-body">
          <option>This Week</option>
          <option>Last Week</option>
        </select>
      </div>

      <div className="flex-1 min-h-[200px] sm:min-h-[280px]">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
          </div>
        ) : transactions.filter(t => t.type === "Payment").length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full space-y-3 pb-8 text-center px-4">
            <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
              <span className="text-xl">📈</span>
            </div>
            <div>
              <p className="text-sm font-medium text-heading">No collection data</p>
              <p className="text-xs text-body mt-1">Start recording customer payments to see your daily collection trends.</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                formatter={(value) => [`₹${value}`, "Collection"]}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#16A34A"
                strokeWidth={3}
                fill="url(#colorAmount)"
              />
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16A34A" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}