import CollectionChart from "./CollectionChart";
import AIInsights from "./AIInsights";
import RecentTransactions from "./RecentTransactions";
import QuickActions from "./QuickActions";

export default function DashboardGrid() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-12">

      {/* Row 1 */}
      <div className="lg:col-span-2">
        <CollectionChart />
      </div>
      <div className="lg:col-span-1">
        <RecentTransactions />
      </div>

      {/* Row 2 */}
      <div className="lg:col-span-2">
        <QuickActions />
      </div>
      <div className="lg:col-span-1">
        <AIInsights />
      </div>

    </div>
  );
}