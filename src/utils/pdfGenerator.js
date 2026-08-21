import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const generateStatementPDF = async (customer, transactions, businessName) => {
  // Create a new PDF document
  const doc = new jsPDF();
  
  // Colors and styling constants
  const primaryColor = [22, 163, 74]; // green-600
  const darkText = [30, 41, 59]; // slate-800
  const lightText = [100, 116, 139]; // slate-500
  
  // Header section
  doc.setFontSize(22);
  doc.setTextColor(...primaryColor);
  doc.text(businessName || "Khata AI", 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(...lightText);
  doc.text("Account Statement", 14, 30);
  
  // Right side - Date
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
  doc.text(`Date: ${today}`, 196, 22, { align: "right" });
  
  // Divider
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.line(14, 35, 196, 35);
  
  // Customer Info
  doc.setFontSize(12);
  doc.setTextColor(...darkText);
  doc.setFont("helvetica", "bold");
  doc.text("Statement For:", 14, 45);
  
  doc.setFontSize(14);
  doc.text(customer.name, 14, 52);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...lightText);
  if (customer.phone) doc.text(`Phone: ${customer.phone}`, 14, 58);
  
  // Summary Box
  const startY = 70;
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(14, startY, 182, 25, 3, 3, "FD");
  
  doc.setFontSize(10);
  doc.setTextColor(...lightText);
  doc.text("Total Outstanding Balance", 20, startY + 10);
  
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  const balance = customer.balance || 0;
  const balanceText = balance > 0 ? `Rs. ${balance} (Due)` : balance < 0 ? `Rs. ${Math.abs(balance)} (Advance)` : "Rs. 0 (Settled)";
  doc.setTextColor(balance > 0 ? 220 : 22, balance > 0 ? 38 : 163, balance > 0 ? 38 : 74);
  doc.text(balanceText, 20, startY + 18);
  
  // Transactions Table
  const tableData = transactions.map(t => [
    t.date,
    t.note || "-",
    t.type === "Credit" ? `Rs. ${t.amount}` : "-",
    t.type === "Payment" ? `Rs. ${t.amount}` : "-"
  ]);

  autoTable(doc, {
    startY: startY + 35,
    head: [['Date', 'Details', 'Given (Credit)', 'Got (Payment)']],
    body: tableData,
    theme: 'plain',
    headStyles: {
      fillColor: [241, 245, 249], // slate-100
      textColor: [71, 85, 105], // slate-600
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 9,
      textColor: [51, 65, 85], // slate-700
      lineColor: [226, 232, 240], // slate-200
      lineWidth: 0.1,
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    }
  });
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...lightText);
    doc.text(
      `Powered by Digi Khata - Page ${i} of ${pageCount}`,
      105,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  return doc;
};

export const generateGlobalLedgerPDF = async (transactions, businessName) => {
  const doc = new jsPDF();
  
  const primaryColor = [22, 163, 74];
  const darkText = [30, 41, 59];
  const lightText = [100, 116, 139];
  
  // Header section
  doc.setFontSize(22);
  doc.setTextColor(...primaryColor);
  doc.text(businessName || "Khata AI", 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(...lightText);
  doc.text("Global Ledger Report", 14, 30);
  
  // Right side - Date
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
  doc.text(`Date: ${today}`, 196, 22, { align: "right" });
  
  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 35, 196, 35);

  // Summary Box
  const totalCredit = transactions.filter(t => t.type === "Credit").reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
  const totalPayment = transactions.filter(t => t.type === "Payment").reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const startY = 45;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, startY, 182, 20, 3, 3, "FD");
  
  doc.setFontSize(10);
  doc.setTextColor(...lightText);
  doc.text("Total Credit Given:", 20, startY + 8);
  doc.text("Total Payment Received:", 100, startY + 8);
  
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(220, 38, 38); // red
  doc.text(`Rs. ${totalCredit}`, 20, startY + 15);
  
  doc.setTextColor(22, 163, 74); // green
  doc.text(`Rs. ${totalPayment}`, 100, startY + 15);

  // Transactions Table
  const tableData = transactions.map(t => [
    t.date,
    t.customerName || "Unknown",
    t.note || "-",
    t.type === "Credit" ? `Rs. ${t.amount}` : "-",
    t.type === "Payment" ? `Rs. ${t.amount}` : "-"
  ]);

  autoTable(doc, {
    startY: startY + 30,
    head: [['Date', 'Customer', 'Details', 'Given (Credit)', 'Got (Payment)']],
    body: tableData,
    theme: 'plain',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [71, 85, 105],
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 9,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    }
  });
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...lightText);
    doc.text(
      `Powered by Digi Khata - Page ${i} of ${pageCount}`,
      105,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  return doc;
};
