import { Bot, Send, Sparkles, Languages } from "lucide-react";

export default function AI() {
  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">AI Assistant</h1>
          <p className="text-body text-sm">Generate smart reminders and analyze your business</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-card border border-border rounded-2xl shadow-sm flex flex-col overflow-hidden">
        
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
          
          {/* Bot Message 1 */}
          <div className="flex gap-4 max-w-3xl">
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex-shrink-0 flex items-center justify-center border border-primary-200 dark:border-primary-900/50">
              <Bot className="w-5 h-5 text-primary-600 dark:text-primary-500" />
            </div>
            <div className="bg-white dark:bg-slate-800 border border-border rounded-2xl rounded-tl-sm p-5 text-sm text-heading shadow-sm">
              <p className="font-medium mb-3">Hello! Here's your business summary for today:</p>
              <ul className="list-disc pl-4 space-y-2 text-body mb-4">
                <li>Today's collections increased 15% compared to yesterday.</li>
                <li>Outstanding reduced by ₹2,500.</li>
                <li><span className="font-semibold text-red-600 dark:text-red-500">2 customers</span> have dues older than 30 days and need reminders.</li>
              </ul>
              <button className="flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors">
                <Sparkles className="w-4 h-4" />
                Draft Reminders
              </button>
            </div>
          </div>

          {/* User Message */}
          <div className="flex gap-4 max-w-3xl ml-auto flex-row-reverse">
            <div className="w-10 h-10 rounded-full bg-primary-600 flex-shrink-0 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <div className="bg-primary-600 text-white rounded-2xl rounded-tr-sm p-4 text-sm shadow-sm">
              <p>Yes, draft a reminder for Ramesh.</p>
            </div>
          </div>

          {/* Bot Message 2 */}
          <div className="flex gap-4 max-w-3xl">
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex-shrink-0 flex items-center justify-center border border-primary-200 dark:border-primary-900/50">
              <Bot className="w-5 h-5 text-primary-600 dark:text-primary-500" />
            </div>
            <div className="bg-white dark:bg-slate-800 border border-border rounded-2xl rounded-tl-sm p-5 text-sm text-heading shadow-sm">
              <p className="font-medium mb-3">Here is a draft for Ramesh Kumar:</p>
              
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 mb-4 text-slate-700 dark:text-slate-300 italic">
                "Hi Ramesh, This is a friendly reminder that your outstanding balance is ₹4,500. Please pay at your convenience. Thank you."
              </div>

              <div className="flex items-center gap-3">
                <button className="flex-1 bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-600 transition-colors shadow-sm">
                  Send via WhatsApp
                </button>
                <div className="flex border border-border rounded-xl overflow-hidden text-sm font-medium">
                  <button className="px-3 py-2 bg-slate-100 dark:bg-slate-700 text-heading">EN</button>
                  <button className="px-3 py-2 bg-white dark:bg-slate-800 text-body hover:bg-slate-50 dark:hover:bg-slate-700 border-l border-border">HI</button>
                  <button className="px-3 py-2 bg-white dark:bg-slate-800 text-body hover:bg-slate-50 dark:hover:bg-slate-700 border-l border-border">TE</button>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Input Area */}
        <div className="p-4 bg-white dark:bg-slate-800 border-t border-border flex items-center gap-3">
          <input 
            type="text" 
            placeholder="Ask AI to analyze data or generate messages..." 
            className="flex-1 bg-slate-50 dark:bg-slate-900/50 border border-border rounded-xl px-4 py-3 text-sm text-heading placeholder-body outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
          />
          <button className="w-12 h-12 flex-shrink-0 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20">
            <Send className="w-5 h-5 ml-1" />
          </button>
        </div>

      </div>
    </div>
  );
}