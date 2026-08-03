import { Bot, Lightbulb } from "lucide-react";

export default function AIRecommendations() {
  const tips = [
    "Customer usually pays every Saturday.",
    "Outstanding has increased by ₹1,500 this month.",
  ];

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6 h-fit">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
          <Bot className="w-5 h-5 text-primary-600" />
        </div>
        <h2 className="text-base font-semibold text-heading">
          AI Recommendations
        </h2>
      </div>

      <div className="space-y-3">
        {tips.map((tip, index) => (
          <div
            key={index}
            className="flex gap-3 bg-slate-50 border border-border rounded-xl p-3 text-sm text-body"
          >
            <Lightbulb className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
            <p>{tip}</p>
          </div>
        ))}

        <button className="w-full mt-4 bg-primary-50 text-primary-700 font-medium py-2.5 rounded-xl hover:bg-primary-100 transition-colors text-sm">
          Send Payment Reminder
        </button>
      </div>
    </div>
  );
}