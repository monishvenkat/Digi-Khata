import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, Plus, MoreHorizontal, ChevronRight, Loader2, Eye, Phone, MessageCircle, Edit, Trash2, AlertTriangle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { firestoreService } from "../services/firestoreService";
import { useAuth } from "../contexts/AuthContext";
import Modal from "../components/ui/Modal";
import CustomerForm from "../components/customers/CustomerForm";

export default function Customers() {
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const location = useLocation();
  const [search, setSearch] = useState(location.state?.searchQuery || "");
  const [menuState, setMenuState] = useState({ id: null, x: 0, y: 0 });
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef(null);

  // Listen for navigation state changes to update search if navigating from Navbar again
  useEffect(() => {
    if (location.state?.searchQuery) {
      setSearch(location.state.searchQuery);
      // Clear the state so it doesn't persist on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = () => setMenuState({ id: null, x: 0, y: 0 });
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers', currentUser?.uid],
    queryFn: () => firestoreService.getCustomers(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => firestoreService.deleteCustomer(currentUser.uid, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setCustomerToDelete(null);
    }
  });

  const filteredCustomers = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const handleExportCSV = () => {
    if (customers.length === 0) {
      alert("No customers to export!");
      return;
    }

    const headers = ["Name", "Phone", "Balance", "Address", "Last Transaction Date"];
    const csvContent = [
      headers.join(","),
      ...customers.map(c => [
        `"${(c.name || '').replace(/"/g, '""')}"`,
        `"${(c.phone || '').replace(/"/g, '""')}"`,
        c.balance || 0,
        `"${(c.address || '').replace(/"/g, '""')}"`,
        `"${c.lastTransaction || ''}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `digi_khata_customers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
          alert("Invalid CSV or empty file.");
          setIsImporting(false);
          return;
        }

        // Assume first row is headers: Name, Phone, Balance, Address
        for (let i = 1; i < lines.length; i++) {
          const columns = lines[i].split(',').map(col => col.trim().replace(/^"|"$/g, '')); // Basic CSV parsing
          const name = columns[0];
          if (!name) continue;

          await firestoreService.addCustomer(currentUser.uid, {
            name: name,
            phone: columns[1] || '',
            balance: parseFloat(columns[2]) || 0,
            address: columns[3] || '',
          });
        }
        
        queryClient.invalidateQueries({ queryKey: ['customers'] });
        alert("Import successful!");
      } catch (err) {
        console.error("Import error", err);
        alert("Error importing customers. Please check CSV format.");
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">Customers</h1>
          <p className="text-body text-sm">Manage all your customers and their balances</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <input 
            type="file" 
            accept=".csv" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleImportCSV} 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-heading px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Import CSV"}
          </button>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-heading px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            Export CSV
          </button>
          <button 
            onClick={() => setShowAddCustomer(true)}
            className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20 whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-card border border-border rounded-2xl shadow-sm">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-border rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-heading placeholder-body"
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select className="w-full sm:w-auto text-sm bg-slate-50 dark:bg-slate-800/50 border border-border rounded-xl px-3 py-2 outline-none text-body cursor-pointer">
              <option>Filter: All</option>
              <option>With Dues</option>
              <option>Settled</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-visible min-h-[300px]">
          <div className="overflow-x-auto overflow-y-visible">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-border bg-slate-50/50 dark:bg-slate-800/30">
                  <th className="px-6 py-4 text-xs font-semibold text-body uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-semibold text-body uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-4 text-xs font-semibold text-body uppercase tracking-wider">Last Paid</th>
                  <th className="px-6 py-4 text-xs font-semibold text-body uppercase tracking-wider text-right">Outstanding</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border relative">
                {isLoading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center">
                      <Loader2 className="w-8 h-8 text-primary-500 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer) => (
                    <tr 
                      key={customer.id} 
                      onClick={() => navigate(`/customers/${customer.id}`)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-500 font-bold text-sm">
                            {customer.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-heading group-hover:text-primary-600 transition-colors">
                            {customer.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-body">{customer.phone}</td>
                      <td className="px-6 py-4 text-sm text-body">
                        {customer.lastTransaction || 'No payments'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-semibold ${customer.balance > 0 ? 'text-red-600 dark:text-red-500' : 'text-heading'}`}>
                          ₹{Math.abs(customer.balance || 0)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="relative">
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                if (menuState.id === customer.id) {
                                  setMenuState({ id: null, x: 0, y: 0 });
                                } else {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  setMenuState({
                                    id: customer.id,
                                    x: rect.right - 192, // dropdown is w-48 (192px)
                                    y: rect.bottom + 8
                                  });
                                }
                              }}
                              className="p-2 text-slate-400 hover:text-heading hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                              <MoreHorizontal className="w-5 h-5" />
                            </button>
                            
                            {menuState.id === customer.id && (
                              <div 
                                className="fixed bg-card border border-border rounded-xl shadow-lg z-50 py-1 w-48"
                                style={{ top: menuState.y, left: menuState.x }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button 
                                  onClick={() => navigate(`/customers/${customer.id}`)}
                                  className="w-full text-left px-4 py-2 text-sm text-body hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-heading flex items-center gap-2 transition-colors"
                                >
                                  <Eye className="w-4 h-4" /> View Ledger
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCustomerToEdit(customer);
                                    setMenuState({ id: null, x: 0, y: 0 });
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-body hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-heading flex items-center gap-2 transition-colors"
                                >
                                  <Edit className="w-4 h-4" /> Edit Details
                                </button>
                                <a 
                                  href={`tel:${customer.phone}`}
                                  className="w-full text-left px-4 py-2 text-sm text-body hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-heading flex items-center gap-2 transition-colors"
                                >
                                  <Phone className="w-4 h-4" /> Call Customer
                                </a>
                                <a 
                                  href={`https://wa.me/91${customer.phone.replace(/\D/g, '')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 flex items-center gap-2 transition-colors"
                                >
                                  <MessageCircle className="w-4 h-4" /> WhatsApp
                                </a>
                                <div className="border-t border-border my-1"></div>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCustomerToDelete(customer);
                                    setMenuState({ id: null, x: 0, y: 0 });
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" /> Delete
                                </button>
                              </div>
                            )}
                          </div>
                          <div className="p-2 text-slate-400 group-hover:text-primary-600 group-hover:bg-primary-50 dark:group-hover:bg-primary-900/30 rounded-lg transition-colors">
                            <ChevronRight className="w-5 h-5" />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {!isLoading && filteredCustomers.length === 0 && (
            <div className="p-8 text-center text-body">
              No customers found.
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Customer Modal */}
      <Modal
        open={showAddCustomer || !!customerToEdit}
        onClose={() => {
          setShowAddCustomer(false);
          setCustomerToEdit(null);
        }}
        title={customerToEdit ? "Edit Customer" : "Add New Customer"}
      >
        <CustomerForm 
          onClose={() => {
            setShowAddCustomer(false);
            setCustomerToEdit(null);
          }} 
          initialData={customerToEdit}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!customerToDelete}
        onClose={() => setCustomerToDelete(null)}
        title="Delete Customer"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-600 mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <p className="text-center text-heading font-semibold text-lg">Are you sure?</p>
          <p className="text-center text-sm text-body">
            You are about to delete <strong>{customerToDelete?.name}</strong>. This action cannot be undone and will permanently remove them from your list.
          </p>
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border mt-6">
            <button
              onClick={() => setCustomerToDelete(null)}
              disabled={deleteMutation.isPending}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-heading hover:bg-slate-100 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => deleteMutation.mutate(customerToDelete.id)}
              disabled={deleteMutation.isPending}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-700 shadow-sm shadow-red-500/20 disabled:opacity-70 transition-colors flex items-center gap-2"
            >
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {deleteMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}