import { TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function HeroSection() {
  const { currentUser } = useAuth();

  const { data: userData } = useQuery({
    queryKey: ['userDoc', currentUser?.uid],
    queryFn: async () => {
      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : null;
    },
    enabled: !!currentUser?.uid
  });

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', currentUser?.uid],
    queryFn: () => firestoreService.getTransactions(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Calculate today's revenue (sum of payments today)
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const todaysRevenue = transactions
    .filter(t => t.date === todayStr && t.type === "Payment")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const yesterdaysRevenue = transactions
    .filter(t => t.date === yesterdayStr && t.type === "Payment")
    .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  let change = 0;
  if (yesterdaysRevenue > 0) {
    change = Math.round(((todaysRevenue - yesterdaysRevenue) / yesterdaysRevenue) * 100);
  } else if (todaysRevenue > 0) {
    change = 100;
  }

  const isPositive = change >= 0;

  return (
    <div className="relative overflow-hidden bg-primary-600 rounded-3xl p-8 text-white shadow-xl shadow-primary-500/20">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
      
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-1">{getGreeting()} 👋</h1>
          <p className="text-primary-50 text-lg">Welcome back, {userData?.businessName?.split(' ')[0] || "Owner"}.</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 min-w-[240px]">
          <p className="text-primary-50 text-sm font-medium mb-1">Today's Revenue</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">
              {isLoading ? <Loader2 className="w-8 h-8 animate-spin opacity-50" /> : `₹${todaysRevenue}`}
            </span>
            {!isLoading && (
              <div className={`flex items-center gap-1 text-sm bg-white/20 px-2 py-1 rounded-lg ${isPositive ? 'text-green-300' : 'text-red-300'}`}>
                {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span>{change > 0 ? '+' : ''}{change}%</span>
              </div>
            )}
          </div>
          <p className="text-primary-100 text-xs mt-2 opacity-80">compared to yesterday</p>
        </div>
      </div>
    </div>
  );
}