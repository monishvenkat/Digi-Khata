import CustomerCard from "./CustomerCard";
import { customers } from "../../data/mockData";

function CustomerList() {
  return (
    <div className="grid gap-4">
      {customers.map((customer) => (
        <CustomerCard
          key={customer.id}
          customer={customer}
        />
      ))}
    </div>
  );
}

export default CustomerList;