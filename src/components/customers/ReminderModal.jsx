import { useState } from "react";
import { MessageCircle, Check } from "lucide-react";
import Modal from "../ui/Modal";

export default function ReminderModal({ open, onClose, customer, businessName }) {
  const [language, setLanguage] = useState("english");
  
  const handleSend = () => {
    const balance = customer?.balance || 0;
    const phone = customer?.phone?.replace(/\D/g, ""); // Strip non-numeric
    
    if (!phone) {
      alert("This customer does not have a valid phone number saved.");
      return;
    }

    let message = "";
    if (language === "english") {
      message = `Hello ${customer.name}, this is a gentle reminder from ${businessName}. Your current outstanding balance is ₹${balance}. Please clear your dues at your earliest convenience. Thank you!`;
    } else if (language === "hinglish") {
      message = `Namaste ${customer.name} ji, ${businessName} ki taraf se reminder. Aapka pending balance ₹${balance} hai. Kripya jald payment karein. Dhanyawad!`;
    } else if (language === "tenglish") {
      message = `Namaskaram ${customer.name} gaaru, ${businessName} nunchi reminder. Mee pending balance ₹${balance}. Dayachesi twaraga chellinchagalaru. Dhanyavadalu!`;
    }

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/91${phone}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, "_blank");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Send WhatsApp Reminder">
      <div className="space-y-4">
        <p className="text-sm text-body mb-4">
          Choose a language for your reminder message to <strong>{customer?.name}</strong>.
        </p>
        
        <div className="space-y-2">
          {/* Option 1: English */}
          <button 
            onClick={() => setLanguage("english")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
              language === "english" ? "border-primary-500 bg-primary-50 dark:bg-slate-800 dark:border-primary-500" : "border-border hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <div className="text-left">
              <h4 className={`font-medium text-sm ${language === "english" ? "text-primary-700 dark:text-primary-400" : "text-heading"}`}>English</h4>
              <p className="text-xs text-body mt-0.5">Hello, this is a gentle reminder...</p>
            </div>
            {language === "english" && <Check className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
          </button>
          
          {/* Option 2: Hinglish */}
          <button 
            onClick={() => setLanguage("hinglish")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
              language === "hinglish" ? "border-primary-500 bg-primary-50 dark:bg-slate-800 dark:border-primary-500" : "border-border hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <div className="text-left">
              <h4 className={`font-medium text-sm ${language === "hinglish" ? "text-primary-700 dark:text-primary-400" : "text-heading"}`}>Hindi (Hinglish)</h4>
              <p className="text-xs text-body mt-0.5">Namaste, ki taraf se reminder...</p>
            </div>
            {language === "hinglish" && <Check className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
          </button>
          
          {/* Option 3: Tenglish */}
          <button 
            onClick={() => setLanguage("tenglish")}
            className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
              language === "tenglish" ? "border-primary-500 bg-primary-50 dark:bg-slate-800 dark:border-primary-500" : "border-border hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <div className="text-left">
              <h4 className={`font-medium text-sm ${language === "tenglish" ? "text-primary-700 dark:text-primary-400" : "text-heading"}`}>Telugu (Tenglish)</h4>
              <p className="text-xs text-body mt-0.5">Namaskaram, nunchi reminder...</p>
            </div>
            {language === "tenglish" && <Check className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
          </button>
        </div>

        <div className="pt-4 flex justify-end gap-3 mt-6 border-t border-border">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-body hover:text-heading hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSend}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-xl hover:bg-green-700 transition-colors shadow-sm shadow-green-500/20"
          >
            <MessageCircle className="w-4 h-4" />
            Send to WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  );
}
