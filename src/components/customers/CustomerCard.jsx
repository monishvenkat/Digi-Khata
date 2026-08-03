import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";

function CustomerCard({ customer }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/customers/${customer.id}`)}
      className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{customer.name}</h3>
          <p className="text-sm text-slate-500">{customer.phone}</p>
        </div>

        <ChevronRight className="text-slate-400" />
      </div>

      <div className="mt-4">
        <p className="text-sm text-slate-500">Outstanding</p>
        <p className="text-2xl font-bold text-green-600">
          ₹{customer.balance}
        </p>
      </div>
    </div>
  );
}

export default CustomerCard;