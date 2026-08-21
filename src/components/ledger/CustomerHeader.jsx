import { Phone, ArrowDownLeft, ArrowUpRight, ArrowLeft, MessageCircle, FileText, Share2, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import ReminderModal from "../customers/ReminderModal";
import { generateStatementPDF } from "../../utils/pdfGenerator";
import { useAuth } from "../../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../../services/firestoreService";

export default function CustomerHeader({ customer, onAddCredit, onReceivePayment }) {
  const [showReminder, setShowReminder] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { currentUser } = useAuth();
  
  // Need to fetch transactions to generate the statement
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions', currentUser?.uid, customer.id],
    queryFn: () => firestoreService.getCustomerTransactions(currentUser?.uid, customer.id),
    enabled: !!currentUser?.uid && !!customer.id
  });

  // Get business name from user profile
  const { data: userProfile } = useQuery({
    queryKey: ['userProfile', currentUser?.uid],
    queryFn: () => firestoreService.getUserProfile(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const businessName = userProfile?.businessName || "Khata AI";

  const handleDownloadPDF = async () => {
    try {
      setIsGenerating(true);
      const doc = await generateStatementPDF(customer, transactions, businessName);
      doc.save(`Statement_${customer.name}_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSharePDF = async () => {
    try {
      setIsGenerating(true);
      const doc = await generateStatementPDF(customer, transactions, businessName);
      const pdfBlob = doc.output("blob");
      
      const file = new File([pdfBlob], `Statement_${customer.name}.pdf`, {
        type: "application/pdf",
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Account Statement - ${customer.name}`,
          text: `Here is the account statement for ${customer.name} from ${businessName}.`,
          files: [file],
        });
      } else {
        alert("Native sharing is not supported on this browser. Please use the Download option instead.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to share PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

      <div className="flex justify-between items-center mb-6">
        <Link to="/customers" className="inline-flex items-center gap-2 text-sm text-body hover:text-heading transition-colors font-medium relative z-10">
          <ArrowLeft className="w-4 h-4" />
          Back to Customers
        </Link>
        
        <div className="flex gap-2 relative z-10">
          {/* Native Share button (only shows on mobile/supported browsers usually, but we'll show it generally and fallback to alert) */}
          <button 
            onClick={handleSharePDF}
            disabled={isGenerating}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary-600 bg-white border border-border px-3 py-1.5 rounded-lg shadow-sm transition-colors disabled:opacity-50"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </button>
          
          <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary-600 bg-white border border-border px-3 py-1.5 rounded-lg shadow-sm transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Statement</span>
          </button>
          
          <button 
            onClick={() => setShowReminder(true)}
            className="flex items-center gap-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-green-100 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Reminder</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-3xl font-bold text-primary-700 shadow-sm border-4 border-white">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-heading mb-1">{customer.name}</h1>
            <div className="flex items-center gap-2 text-body text-sm font-medium">
              <Phone className="w-4 h-4" />
              <span>{customer.phone}</span>
            </div>
          </div>
        </div>

        <div className="md:text-right flex flex-col md:items-end border-t md:border-t-0 md:border-l border-border pt-6 md:pt-0 md:pl-8">
          <p className="text-body text-sm font-medium mb-1">Total Outstanding</p>
          <h2 className={`text-4xl font-bold ${customer.balance > 0 ? 'text-red-600' : 'text-slate-900'}`}>
            ₹{Math.abs(customer.balance || 0)}
          </h2>

          <div className="flex gap-3 mt-5 w-full md:w-auto">
            <button
              onClick={onReceivePayment}
              className="flex-1 md:flex-none flex justify-center items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20"
            >
              <ArrowDownLeft className="w-4 h-4" />
              Receive Payment
            </button>
            <button
              onClick={onAddCredit}
              className="flex-1 md:flex-none flex justify-center items-center gap-2 bg-white dark:bg-slate-800 border border-border text-heading px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
            >
              <ArrowUpRight className="w-4 h-4 text-red-500" />
              Add Credit
            </button>
          </div>
        </div>

      </div>

      {showReminder && (
        <ReminderModal 
          open={showReminder}
          onClose={() => setShowReminder(false)}
          customer={customer}
          businessName={businessName}
        />
      )}
    </div>
  );
}