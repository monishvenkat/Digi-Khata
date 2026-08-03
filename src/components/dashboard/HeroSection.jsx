import { TrendingUp } from "lucide-react";

export default function HeroSection() {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="relative overflow-hidden bg-primary-600 rounded-3xl p-8 text-white shadow-xl shadow-primary-500/20">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
      
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold mb-1">{getGreeting()} 👋</h1>
          <p className="text-primary-50 text-lg">Welcome back, Monish.</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 min-w-[240px]">
          <p className="text-primary-50 text-sm font-medium mb-1">Today's Revenue</p>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">₹8,400</span>
            <div className="flex items-center gap-1 text-sm bg-white/20 px-2 py-1 rounded-lg">
              <TrendingUp className="w-4 h-4" />
              <span>+14%</span>
            </div>
          </div>
          <p className="text-primary-100 text-xs mt-2 opacity-80">compared to yesterday</p>
        </div>
      </div>
    </div>
  );
}