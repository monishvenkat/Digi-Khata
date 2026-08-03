import { useState, useEffect } from "react";
import { Store, User, Moon, Globe, LogOut, Save, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { firestoreService } from "../services/firestoreService";

export default function Settings() {
  const { currentUser, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("store");
  const [businessName, setBusinessName] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [language, setLanguage] = useState("English");
  const [successMsg, setSuccessMsg] = useState("");

  const { data: userProfile, isLoading } = useQuery({
    queryKey: ['userProfile', currentUser?.uid],
    queryFn: () => firestoreService.getUserProfile(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  useEffect(() => {
    if (userProfile?.businessName) {
      setBusinessName(userProfile.businessName);
    }
    if (userProfile?.currency) {
      setCurrency(userProfile.currency);
    }
    if (userProfile?.language) {
      setLanguage(userProfile.language);
    }
  }, [userProfile]);

  const updateProfileMutation = useMutation({
    mutationFn: (newProfile) => firestoreService.updateUserProfile(currentUser.uid, newProfile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile', currentUser?.uid] });
      setSuccessMsg("Settings saved successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  });

  const handleSaveStore = (e) => {
    e.preventDefault();
    if (!businessName.trim()) return;
    updateProfileMutation.mutate({ businessName, currency });
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate({ language });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12 max-w-4xl">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">Settings</h1>
          <p className="text-body text-sm">Manage your store preferences and account</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        
        {/* Sidebar Nav (Internal) */}
        <div className="w-full md:w-64 bg-slate-50 dark:bg-slate-800/30 border-b md:border-b-0 md:border-r border-border p-4 space-y-1 shrink-0">
          <button 
            onClick={() => setActiveTab("store")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "store" ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-500 shadow-sm" : "text-body hover:bg-slate-100 dark:hover:bg-slate-700/50"
            }`}
          >
            <Store className="w-4 h-4" />
            Store Details
          </button>
          <button 
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "profile" ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-500 shadow-sm" : "text-body hover:bg-slate-100 dark:hover:bg-slate-700/50"
            }`}
          >
            <User className="w-4 h-4" />
            Profile Info
          </button>
          <button 
            onClick={() => setActiveTab("preferences")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "preferences" ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-500 shadow-sm" : "text-body hover:bg-slate-100 dark:hover:bg-slate-700/50"
            }`}
          >
            <Globe className="w-4 h-4" />
            Preferences
          </button>
          
          <div className="pt-4 mt-4 border-t border-border">
            <button 
              onClick={() => {
                if (window.confirm("Are you sure you want to sign out?")) {
                  logout();
                }
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Form Area */}
        <div className="flex-1 p-6 md:p-8">
          
          {isLoading ? (
            <div className="flex justify-center items-center py-12 h-full">
              <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
            </div>
          ) : (
            <>
              {/* TAB: STORE DETAILS */}
              {activeTab === "store" && (
                <div className="animate-in fade-in duration-300">
                  <h2 className="text-lg font-semibold text-heading mb-6">Store Details</h2>
                  <form onSubmit={handleSaveStore} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-heading mb-2">Business Name (Store Name)</label>
                      <input 
                        type="text" 
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Khata Supermart"
                        required
                        className="w-full max-w-md bg-white dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                      />
                      <p className="text-xs text-slate-500 mt-1.5 max-w-md">
                        This name will be displayed on all your PDF statements and WhatsApp reminders.
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-heading mb-2">Default Currency</label>
                      <select 
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full max-w-md bg-white dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                      >
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>

                    <div className="pt-6 flex items-center justify-between max-w-md">
                      <div>
                        {successMsg && (
                          <div className="flex items-center gap-2 text-green-600 text-sm font-medium animate-in fade-in slide-in-from-left-2">
                            <CheckCircle2 className="w-4 h-4" />
                            {successMsg}
                          </div>
                        )}
                      </div>
                      <button 
                        type="submit"
                        disabled={updateProfileMutation.isPending || (businessName === (userProfile?.businessName || "") && currency === (userProfile?.currency || "INR"))}
                        className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {updateProfileMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Store
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB: PROFILE INFO */}
              {activeTab === "profile" && (
                <div className="animate-in fade-in duration-300">
                  <h2 className="text-lg font-semibold text-heading mb-6">Profile Info</h2>
                  
                  <div className="space-y-6 max-w-md">
                    {/* Account Owner */}
                    <div className="pb-6 border-b border-border">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-500 text-2xl font-bold border-4 border-white dark:border-card shadow-sm">
                          {businessName ? businessName.charAt(0).toUpperCase() : "O"}
                        </div>
                        <div>
                          <h3 className="font-medium text-heading text-sm mb-1">Account Owner</h3>
                          <p className="text-body text-xs">Manage your personal info</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-heading mb-2">Account Email</label>
                        <input 
                          type="email" 
                          value={currentUser?.email || ""}
                          disabled
                          className="w-full bg-slate-50 dark:bg-slate-900/50 border border-border rounded-xl px-4 py-2.5 text-sm text-body cursor-not-allowed"
                        />
                        <p className="text-[11px] text-slate-500 mt-1.5">
                          Email cannot be changed once registered.
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-heading mb-2">User ID</label>
                        <input 
                          type="text" 
                          value={currentUser?.uid || ""}
                          disabled
                          className="w-full bg-slate-50 dark:bg-slate-900/50 border border-border rounded-xl px-4 py-2.5 text-[11px] font-mono text-body cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: PREFERENCES */}
              {activeTab === "preferences" && (
                <div className="animate-in fade-in duration-300">
                  <h2 className="text-lg font-semibold text-heading mb-6">App Preferences</h2>
                  
                  <form onSubmit={handleSavePreferences} className="space-y-5">
                    <div className="flex items-center justify-between max-w-md p-4 border border-border rounded-xl bg-slate-50 dark:bg-slate-800/30 mb-3">
                      <div className="flex items-center gap-3">
                        <Moon className="w-5 h-5 text-body" />
                        <div>
                          <p className="text-sm font-medium text-heading">Dark Mode</p>
                          <p className="text-xs text-body">Toggle dark theme across the app</p>
                        </div>
                      </div>
                      <div 
                        onClick={toggleTheme}
                        className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors duration-300 ${isDarkMode ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all duration-300 ${isDarkMode ? 'left-[22px]' : 'left-0.5'}`}></div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 max-w-md italic">This instantly applies across the entire app.</p>

                    <div className="flex items-center justify-between max-w-md p-4 border border-border rounded-xl bg-slate-50 dark:bg-slate-800/30 mt-4">
                      <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-body" />
                        <div>
                          <p className="text-sm font-medium text-heading">App Language</p>
                          <p className="text-xs text-body">Select default language</p>
                        </div>
                      </div>
                      <select 
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-border rounded-lg px-3 py-1.5 text-sm outline-none font-medium text-heading"
                      >
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Telugu">Telugu</option>
                      </select>
                    </div>

                    <div className="pt-6 flex items-center justify-between max-w-md">
                      <div>
                        {successMsg && (
                          <div className="flex items-center gap-2 text-green-600 text-sm font-medium animate-in fade-in slide-in-from-left-2">
                            <CheckCircle2 className="w-4 h-4" />
                            {successMsg}
                          </div>
                        )}
                      </div>
                      <button 
                        type="submit"
                        disabled={updateProfileMutation.isPending || language === (userProfile?.language || "English")}
                        className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {updateProfileMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save Preferences
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}