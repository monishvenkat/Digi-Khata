import { NavLink, Link } from "react-router-dom";
import { 
  Home, 
  Users, 
  BookOpen, 
  BarChart2, 
  Bot, 
  Settings, 
  LogOut 
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const mainNav = [
  { name: "Dashboard", path: "/", icon: Home },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Ledger", path: "/ledger", icon: BookOpen },
  { name: "Reports", path: "/reports", icon: BarChart2 },
  { name: "AI Assistant", path: "/ai", icon: Bot },
];

const settingsNav = [
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { logout } = useAuth();
  
  return (
    <aside className="fixed top-0 left-0 h-screen w-64 border-r border-border bg-card hidden md:flex flex-col z-50 transition-colors duration-200">
      {/* Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-border">
          <Link to="/" className="flex items-center gap-2 px-2">
            <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center shadow-sm shadow-primary-600/20">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="text-heading text-xl font-bold tracking-tight">Digi-Khata</span>
          </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-8">
        
        {/* Main Section */}
        <div>
          <p className="px-3 text-[11px] font-bold text-body/50 tracking-wider mb-3">MAIN</p>
          <nav className="flex flex-col gap-1">
            {mainNav.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary-50 dark:bg-primary-500/10 text-primary-600 shadow-sm"
                      : "text-body hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-heading"
                  }`
                }
              >
                <item.icon className="w-[18px] h-[18px]" />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Settings Section */}
        <div>
          <p className="px-3 text-[11px] font-bold text-body/50 tracking-wider mb-3">SETTINGS</p>
          <nav className="flex flex-col gap-1">
            {settingsNav.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary-50 dark:bg-primary-500/10 text-primary-600 shadow-sm"
                      : "text-body hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-heading"
                  }`
                }
              >
                <item.icon className="w-[18px] h-[18px]" />
                {item.name}
              </NavLink>
            ))}
            <button 
              onClick={() => {
                if (window.confirm("Are you sure you want to sign out?")) {
                  logout();
                }
              }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-body hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 transition-all duration-200 mt-1 w-full text-left"
            >
              <LogOut className="w-[18px] h-[18px]" />
              Logout
            </button>
          </nav>
        </div>

      </div>
    </aside>
  );
}
