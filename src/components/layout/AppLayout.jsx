import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import BottomNav from "./BottomNav";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-background font-sans">
      <Sidebar />
      <div className="w-full md:pl-64 flex flex-col min-h-screen pb-16 md:pb-0">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto overflow-x-hidden pt-20 md:pt-24 transition-colors duration-200">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
