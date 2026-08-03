import { customers } from "../data/mockData";

export const customerService = {
  getAll() {
    return customers;
  },

  getById(id) {
    return customers.find((customer) => customer.id === Number(id));
  },
};