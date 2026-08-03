import { Plus, Wallet, Users, ArrowRight } from "lucide-react";

export default function QuickActions({ onAddCredit, onAddPayment, onAddCustomer }) {
  const actions = [
    {
      title: "Add Credit",
      description: "Record a new credit given",
      icon: Plus,
      color: "text-red-600",
      bg: "bg-red-100",
      border: "border-red-200",
      onClick: onAddCredit
    },
    {
      title: "Add Payment",
      description: "Record a received payment",
      icon: Wallet,
      color: "text-green-600",
      bg: "bg-green-100",
      border: "border-green-200",
      onClick: onAddPayment
    },
    {
      title: "New Customer",
      description: "Onboard a new customer",
      icon: Users,
      color: "text-primary-600",
      bg: "bg-primary-100",
      border: "border-primary-200",
      onClick: onAddCustomer
    }
  ];

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-4 sm:p-6 h-full flex flex-col">
      <h2 className="text-base font-semibold text-heading mb-4 sm:mb-6">
        Quick Actions
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 flex-1">
        {actions.map((action, idx) => (
          <button 
            key={idx}
            onClick={action.onClick}
            className={`group text-left border rounded-xl p-3 sm:p-4 flex sm:block items-center gap-4 sm:gap-0 transition-all duration-200 hover:shadow-md sm:hover:-translate-y-0.5 bg-slate-50 dark:bg-slate-800/50 ${action.border} dark:border-slate-700/50`}
          >
            <div className={`w-10 h-10 shrink-0 sm:w-10 sm:h-10 rounded-full ${action.bg} dark:bg-opacity-20 ${action.color} flex items-center justify-center sm:mb-3 group-hover:scale-110 transition-transform`}>
              <action.icon className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-heading text-sm mb-0.5 sm:mb-1">{action.title}</h3>
              <p className="text-xs text-body hidden sm:block sm:mb-3">{action.description}</p>
              <div className={`hidden sm:flex items-center gap-1 text-xs font-semibold ${action.color} opacity-80 group-hover:opacity-100 transition-opacity`}>
                Get Started <ArrowRight className="w-3 h-3" />
              </div>
            </div>
            {/* Mobile arrow */}
            <div className="sm:hidden text-slate-300 group-hover:text-slate-500">
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}