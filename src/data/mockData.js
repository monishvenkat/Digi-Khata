export const customers = [
  {
    id: 1,
    name: "Ramesh Kumar",
    phone: "9876543210",
    balance: 4500,
    lastTransaction: "Yesterday",
  },
  {
    id: 2,
    name: "Suresh",
    phone: "9123456780",
    balance: 2100,
    lastTransaction: "2 days ago",
  },
  {
    id: 3,
    name: "Anil",
    phone: "9988776655",
    balance: 980,
    lastTransaction: "Today",
  },
];

export const transactions = [
  {
    id: 1,
    customerId: 1,
    date: "31 Jul",
    type: "Credit",
    note: "Rice & Oil",
    amount: 800,
  },
  {
    id: 2,
    customerId: 1,
    date: "30 Jul",
    type: "Payment",
    note: "Cash",
    amount: 500,
  },
  {
    id: 3,
    customerId: 1,
    date: "28 Jul",
    type: "Credit",
    note: "Groceries",
    amount: 1200,
  },
];
