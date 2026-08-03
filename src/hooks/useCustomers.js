import { useState, useEffect } from "react";
import { customerService } from "../services/customerService";

export function useCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    const data = customerService.getAll();
    setCustomers(data);
  }, []);

  return {
    customers,
    setCustomers,
  };
}