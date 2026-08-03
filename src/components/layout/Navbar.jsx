import { Search, Bell, BookOpen } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";

export default function Navbar() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: userProfile } = useQuery({
    queryKey: ['userProfile', currentUser?.uid],
    queryFn: () => firestoreService.getUserProfile(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const businessName = userProfile?.businessName || "Admin";
  const initial = businessName.charAt(0).toUpperCase();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Use the navigation state to pass the initial search to the Customers page
      navigate('/customers', { state: { searchQuery } });
      setSearchQuery("");
    }
  };

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 md:px-8 fixed top-0 left-0 md:left-64 right-0 z-40 transition-colors duration-200">
      
      {/* Logo (Visible mainly on mobile since desktop has sidebar logo) */}
      <Link to="/" className="flex md:hidden items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center shadow-sm shadow-primary-600/20">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <span className="text-heading text-lg font-bold tracking-tight">Digi-Khata</span>
      </Link>

      {/* Search Bar */}
      <div className="flex-1 max-w-md hidden md:block">
        <form onSubmit={handleSearch} className="relative flex items-center w-full h-10 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent focus-within:border-primary-500 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:shadow-[0_0_0_2px_rgba(34,197,94,0.2)]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3" />
          <input 
            type="text" 
            placeholder="Search customers..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-full bg-transparent pl-10 pr-4 text-sm text-heading placeholder-slate-400 outline-none rounded-xl"
          />
        </form>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 md:gap-6 ml-auto">
        <button className="relative p-2 text-body hover:text-heading transition-colors rounded-full hover:bg-slate-50 dark:hover:bg-slate-800">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-card"></span>
        </button>

        <Link to="/settings" className="flex items-center gap-3 pl-6 border-l border-border cursor-pointer group">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-heading group-hover:text-primary-600 transition-colors truncate max-w-[150px]">{businessName}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-500 flex items-center justify-center font-bold text-sm border-2 border-transparent group-hover:border-primary-200 transition-colors">
            {initial}
          </div>
        </Link>
      </div>
      
    </header>
  );
}
