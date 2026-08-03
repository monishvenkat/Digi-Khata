import { NavLink } from "react-router-dom";
import { Home, Users, BookOpen, Bot, Settings } from "lucide-react";

export default function BottomNav() {
  const navItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "Customers", path: "/customers", icon: Users },
    { name: "Ledger", path: "/ledger", icon: BookOpen },
    { name: "AI", path: "/ai", icon: Bot },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 pb-safe">
      <div className="flex items-center justify-around h-16 px-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? "text-primary-600" : "text-body hover:text-heading"
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[9px] font-medium">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
