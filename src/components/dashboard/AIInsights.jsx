import { Sparkles, TrendingUp, AlertTriangle, Send } from "lucide-react";

export default function AIInsights() {
  return (
    <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-4 sm:p-6 text-white h-full flex flex-col relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-400 opacity-20 rounded-full -ml-5 -mb-5 blur-xl"></div>
      
      <div className="flex items-center gap-2 mb-4 sm:mb-6 relative z-10">
        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-primary-200" />
        <h2 className="text-sm sm:text-base font-semibold text-white">Digi-Khata Assistant</h2>
      </div>

      <div className="flex-1 space-y-3 sm:space-y-4 relative z-10">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/10 hover:bg-white/20 transition-colors cursor-default">
          <div className="flex gap-3">
            <div className="mt-0.5 shrink-0">
              <TrendingUp className="w-4 h-4 text-green-300" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-medium text-white mb-0.5">Collection Trend</h3>
              <p className="text-[10px] sm:text-xs text-primary-100 leading-relaxed">
                Collections are up 15% this week. Thursday is historically your best collection day.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/10 hover:bg-white/20 transition-colors cursor-default">
          <div className="flex gap-3">
            <div className="mt-0.5 shrink-0">
              <AlertTriangle className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-medium text-white mb-0.5">Pending Reminders</h3>
              <p className="text-[10px] sm:text-xs text-primary-100 leading-relaxed mb-2">
                3 customers have dues over 30 days old totaling ₹45,000.
              </p>
              <button className="w-full flex items-center justify-center gap-2 bg-white text-primary-700 rounded-lg py-1.5 sm:py-2 text-xs sm:text-sm font-semibold hover:bg-primary-50 transition-colors shadow-sm">
                <Send className="w-3.5 h-3.5" />
                Send Reminders Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}