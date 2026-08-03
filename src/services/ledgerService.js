import { transactions } from "../data/mockData";

export const ledgerService = {
  getByCustomer(customerId) {
    return transactions.filter(
      (transaction) => transaction.customerId === Number(customerId)
    );
  },
};