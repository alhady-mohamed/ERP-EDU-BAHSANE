
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../services/dataService';
import { Transaction, Student, Instructor, SystemUser, AccountingPeriod, PaymentIntegration } from '../types';
import { Button, Input, Modal, Select } from '../components/ui';
import { 
  Plus, Search, Download, Trash2, Landmark, 
  ArrowUpRight, ArrowDownRight, Scale, Loader2, 
  History as HistoryIcon, UserCircle, Truck, 
  Users, AlertCircle, FileSearch, CheckCircle2,
  TrendingUp, Wallet, Receipt, Calculator,
  Lock, CalendarCheck, BarChart3, ChevronRight, User,
  Info, Sparkles, CreditCard, Banknote,
  Calendar, Filter, FileBadge, FileText, Printer,
  ChevronDown, PieChart as PieChartIcon, FileArchive, 
  ArrowRight, Landmark as SchoolIcon, ShieldCheck,
  ShieldAlert,
  FileDown, BookOpen, PackageOpen, FolderLock,
  LayoutDashboard, ListOrdered, GraduationCap,
  DollarSign,
  CalendarDays,
  ArrowRightCircle,
  Eye,
  FilePieChart,
  ClipboardList,
  ArrowUp,
  ArrowDown,
  Settings,
  Save,
  Building,
  Smartphone,
  Key,
  Database,
  Code,
  Upload,
  Check,
  UserSearch,
  Briefcase,
  BarChart4,
  LineChart,
  Target
} from 'lucide-react';
import { 
  AreaChart, Area, CartesianGrid as RechartsGrid, XAxis as RechartsXAxis, YAxis as RechartsYAxis,
  ResponsiveContainer, Tooltip as RechartsTooltip, PieChart, Pie, Cell, Legend as RechartsLegend,
  BarChart, Bar
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

type FinanceTab = 'Overview' | 'Payment List' | 'Search by Person' | 'Download Reports' | 'Finish Month' | 'Settings';
type ReportType = 'Full' | 'Income' | 'Expense' | 'Payroll';
type AccountingClassification = 'Income - Accounts Receivable' | 'Expense - Accounts Payable' | 'Payroll - Payroll Payable' | '';

const timeframeOptions = [
  { label: 'This Week', value: 'Weekly' },
  { label: 'This Month', value: 'Monthly' },
  { label: 'Last 3 Months', value: 'Quarterly' },
  { label: 'Full Year', value: 'Annual' },
  { label: 'Custom Dates', value: 'Custom' },
];

const CATEGORY_MAP = {
  Income: [
    { value: 'Tuition', label: 'Tuition Fees' },
    { value: 'Grants', label: 'Grants & Funding' },
    { value: 'Donation', label: 'Donations & Gifts' },
    { value: 'Services', label: 'Campus Services' },
    { value: 'Other', label: 'Other Income' }
  ],
  Expense: [
    { value: 'Maintenance', label: 'Maintenance & Repairs' },
    { value: 'Supplies', label: 'Office Supplies' },
    { value: 'Utilities', label: 'Utilities (Power, Water, Net)' },
    { value: 'Equipment', label: 'Equipment Purchase' },
    { value: 'Events', label: 'Events & Activities' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Other', label: 'Other Expense' }
  ],
  Payroll: [
    { value: 'Salary', label: 'Base Salary' },
    { value: 'Bonus', label: 'Performance Bonus' },
    { value: 'Stipend', label: 'Allowance/Stipend' },
    { value: 'Benefits', label: 'Benefits' }
  ]
};

const PIE_COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

// Mock Data for Fallback or Demo Purposes
const MOCK_TRANSACTIONS: Partial<Transaction>[] = [
  { id: 'TX-2024-001', relatedName: 'Alice Johnson', category: 'Tuition', amount: 1200, type: 'Income', date: '2024-03-01', description: 'Term 1 Fee', balance: 0 },
  { id: 'TX-2024-002', relatedName: 'Prof. Smith', category: 'Salary', amount: 4500, type: 'Payroll', date: '2024-03-28', description: 'March Payroll', balance: 0 },
  { id: 'TX-2024-003', relatedName: 'Tech Vendor', category: 'Equipment', amount: 850, type: 'Expense', date: '2024-03-15', description: 'New Projectors', balance: 0 },
  { id: 'TX-2024-004', relatedName: 'Bob Williams', category: 'Tuition', amount: 600, type: 'Income', date: '2024-03-02', description: 'Partial Payment', balance: 600 },
];

export const Finance = () => {
  const { 
    transactions, students, instructors, systemUsers, accountingPeriods,
    addTransaction, deleteTransaction, 
    closeAccountingPeriod, canAccessTab, currentUser, financeSettings, updateFinanceSettings,
    logAction
  } = useData();

  // Navigation Logic
  const financeTabs: FinanceTab[] = ['Overview', 'Payment List', 'Search by Person', 'Download Reports', 'Finish Month', 'Settings'];
  const allowedTabs = financeTabs.filter(t => {
      const permMap: Record<string, string> = {
          'Overview': 'Money Summary',
          'Payment List': 'Current Payments',
          'Search by Person': 'Find Trans History',
          'Download Reports': 'Money Summary',
          'Finish Month': 'Closing the Month',
          'Settings': 'Settings'
      };
      return canAccessTab('finance', permMap[t]);
  });
  
  // State Logic for switching views
  const [activeView, setActiveView] = useState<FinanceTab>(allowedTabs[0] || 'Overview');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'All' | string>('All');
  const [draftId, setDraftId] = useState('');
  
  // Search by Person States
  const [personSearchQuery, setPersonSearchQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState<{id: string, name: string, type: 'Student' | 'Staff', subtext: string, raw: any} | null>(null);

  // History Filter States
  const [hClassification, setHClassification] = useState<AccountingClassification>('');
  const [hEntityId, setHEntityId] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchTriggered, setSearchTriggered] = useState(false);
  const [isHistoryExportOpen, setIsHistoryExportOpen] = useState(false);
  const [isLedgerExportOpen, setIsLedgerExportOpen] = useState(false);

  // Reporting Center States
  const [reportTimeframe, setReportTimeframe] = useState<string>('Monthly');
  const [reportType, setReportType] = useState<ReportType>('Full');
  const [reportStartDate, setReportStartDate] = useState(() => {
    const d = new Date(); d.setDate(1); return d.toISOString().split('T')[0];
  });
  const [reportEndDate, setReportEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Closing Period States
  const [closingStartDate, setClosingStartDate] = useState(() => {
    const d = new Date(); d.setDate(1); return d.toISOString().split('T')[0];
  });
  const [closingEndDate, setClosingEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [closingName, setClosingName] = useState(`Monthly Totals - ${new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}`);
  const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);

  // Settings State
  const [localSettings, setLocalSettings] = useState(financeSettings);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentFormData, setPaymentFormData] = useState<Partial<PaymentIntegration>>({
    providerName: 'Zaad',
    type: 'Mobile Money',
    accountName: '',
    accountNumber: '',
    apiKey: '',
    merchantId: '',
    customCode: '',
    status: 'Active'
  });
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  
  useEffect(() => {
    setLocalSettings(financeSettings);
  }, [financeSettings]);

  const initialFormData: Partial<Transaction> = {
    date: new Date().toISOString().split('T')[0], description: '', amount: 0, totalAmount: 0, balance: 0,
    type: 'Income', category: 'Tuition', relatedName: '', personId: '', paymentMethod: 'Cash', reference: '', status: 'Settled'
  };

  const [formData, setFormData] = useState<Partial<Transaction>>(initialFormData);

  // Auto-Update Category when Type changes
  useEffect(() => {
    const defaults: Record<string, string> = {
        Income: 'Tuition',
        Expense: 'Maintenance',
        Payroll: 'Salary'
    };
    if (formData.type && defaults[formData.type]) {
         setFormData(prev => ({ ...prev, category: defaults[prev.type as string] }));
    }
  }, [formData.type]);

  // Handle Report Timeframe Changes
  useEffect(() => {
    if (reportTimeframe === 'Custom') return;
    const now = new Date();
    const start = new Date();
    if (reportTimeframe === 'Weekly') {
      start.setDate(now.getDate() - now.getDay());
    } else if (reportTimeframe === 'Monthly') {
      start.setDate(1);
    } else if (reportTimeframe === 'Quarterly') {
      start.setMonth(now.getMonth() - 3);
    } else if (reportTimeframe === 'Annual') {
      start.setMonth(0); start.setDate(1);
    }
    setReportStartDate(start.toISOString().split('T')[0]);
    setReportEndDate(now.toISOString().split('T')[0]);
  }, [reportTimeframe]);

  // Global Stats
  const activeTransactions = useMemo(() => transactions.filter(t => !t.isArchived), [transactions]);
  const globalStats = useMemo(() => {
    const income = activeTransactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const expense = activeTransactions.filter(t => t.type !== 'Income').reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, net: income - expense };
  }, [activeTransactions]);

  // Unified Person Search Data
  const allPeople = useMemo(() => {
    const st = students.map(s => ({ id: s.id, name: `${s.firstName} ${s.lastName}`, type: 'Student' as const, subtext: s.studentId, raw: s }));
    const inst = instructors.map(i => ({ 
      id: i.id, 
      name: `Prof. ${(i.firstName || '').replace(/^(Dr\.?|Prof\.?)\s*/i, '')} ${i.lastName}`.trim(), 
      type: 'Staff' as const, 
      subtext: i.email, 
      raw: i 
    }));
    return [...st, ...inst];
  }, [students, instructors]);

  const filteredPeople = useMemo(() => {
    if (!personSearchQuery) return [];
    const term = personSearchQuery.toLowerCase();
    return allPeople.filter(p => p.name.toLowerCase().includes(term) || p.subtext.toLowerCase().includes(term));
  }, [allPeople, personSearchQuery]);

  const personFinancials = useMemo(() => {
    if (!selectedPerson) return null;
    const personTrx = transactions.filter(t => t.personId === selectedPerson.id || t.relatedName?.toLowerCase() === selectedPerson.name.toLowerCase()).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    let totalBilled = 0; let totalPaid = 0; let balance = 0;
    personTrx.forEach(t => {
        if (selectedPerson.type === 'Student' && t.type === 'Income') {
            totalBilled += (t.totalAmount || 0); totalPaid += t.amount; balance += (t.balance || 0);
        } else if (selectedPerson.type === 'Staff' && t.type === 'Payroll') {
            totalPaid += t.amount;
        }
    });
    return { history: personTrx, totalBilled, totalPaid, balance };
  }, [selectedPerson, transactions]);

  // Payment List Filter
  const filteredLedger = useMemo(() => {
    return activeTransactions.filter(t => {
      const matchesSearch = !searchTerm || 
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.relatedName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.reference?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategoryFilter === 'All' || t.category === activeCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [activeTransactions, searchTerm, activeCategoryFilter]);

  const displayTransactions = useMemo(() => {
    if (filteredLedger.length > 0) return filteredLedger;
    if (activeCategoryFilter === 'All' && !searchTerm && transactions.length === 0) return [];
    return filteredLedger; 
  }, [filteredLedger, activeCategoryFilter, searchTerm, transactions]);

  // Dynamic calculations for Report Preview (Improved Logic)
  const reportData = useMemo(() => {
    const start = new Date(reportStartDate);
    const end = new Date(reportEndDate);
    
    // Sort transactions by date descending
    let items = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= start && d <= end;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (reportType === 'Income') items = items.filter(t => t.type === 'Income');
    else if (reportType === 'Expense') items = items.filter(t => t.type === 'Expense');
    else if (reportType === 'Payroll') items = items.filter(t => t.type === 'Payroll');

    const totalMoneyIn = items.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const totalMoneyOut = items.filter(t => t.type !== 'Income').reduce((s, t) => s + t.amount, 0);
    
    // Chart Data Generation (Group by day for current range)
    const dailyMap: Record<string, {name: string, income: number, expense: number}> = {};
    items.forEach(t => {
        const d = t.date; // already YYYY-MM-DD
        if (!dailyMap[d]) dailyMap[d] = { name: d.slice(5), income: 0, expense: 0 };
        if (t.type === 'Income') dailyMap[d].income += t.amount;
        else dailyMap[d].expense += t.amount;
    });
    const chartData = Object.values(dailyMap).sort((a, b) => a.name.localeCompare(b.name)).slice(-14); // Last 14 entries for clean chart

    return { items, totalMoneyIn, totalMoneyOut, net: totalMoneyIn - totalMoneyOut, chartData };
  }, [transactions, reportStartDate, reportEndDate, reportType]);

  // Dynamic Stats for Finish Month
  const closingStats = useMemo(() => {
    const start = new Date(closingStartDate);
    const end = new Date(closingEndDate);
    const rangeItems = activeTransactions.filter(t => {
      const d = new Date(t.date);
      return d >= start && d <= end;
    });
    const income = rangeItems.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const expense = rangeItems.filter(t => t.type !== 'Income').reduce((s, t) => s + t.amount, 0);
    return { income, expense, net: income - expense, count: rangeItems.length, items: rangeItems };
  }, [activeTransactions, closingStartDate, closingEndDate]);

  // Area Chart Data (Global Overview)
  const chartData = useMemo(() => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(); d.setMonth(d.getMonth() - (5 - i)); return d.toLocaleString('default', { month: 'short' });
    });
    const monthlyMap = last6Months.reduce((acc, month) => {
      acc[month] = { name: month, income: 0, expense: 0, net: 0 }; return acc;
    }, {} as Record<string, any>);
    activeTransactions.forEach(t => {
      const m = new Date(t.date).toLocaleString('default', { month: 'short' });
      if (monthlyMap[m]) {
        if (t.type === 'Income') monthlyMap[m].income += t.amount;
        else monthlyMap[m].expense += t.amount;
        monthlyMap[m].net = monthlyMap[m].income - monthlyMap[m].expense;
      }
    });
    return Object.values(monthlyMap);
  }, [activeTransactions]);

  // Pie Chart Data
  const incomeCategoryData = useMemo(() => {
    const totals: Record<string, number> = {};
    activeTransactions.filter(t => t.type === 'Income').forEach(t => { totals[t.category] = (totals[t.category] || 0) + t.amount; });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [activeTransactions]);

  const modalEntityOptions = useMemo(() => {
    if (formData.type === 'Income') return students.map(s => ({ value: s.id, label: `${s.firstName} ${s.lastName} (${s.studentId})`, amount: s.tuitionFee || 0 }));
    if (formData.type === 'Payroll') {
      const teachers = instructors.map(i => ({ value: i.id, label: `Prof. ${i.lastName} (Instructor)`, amount: i.salary || 0 }));
      const staff = systemUsers.map(u => ({ value: u.id, label: `${u.fullName} (${u.role})`, amount: 4000 }));
      return [...teachers, ...staff];
    }
    return [];
  }, [formData.type, students, instructors, systemUsers]);

  const handleModalEntityChange = (id: string) => {
    const selected = modalEntityOptions.find(o => o.value === id);
    if (selected) {
      const cleanName = selected.label.split(' (')[0];
      setFormData(prev => ({ ...prev, personId: id, relatedName: cleanName, totalAmount: selected.amount, amount: selected.amount, balance: 0, description: `${prev.category} for ${cleanName}` }));
    } else setFormData(prev => ({ ...prev, personId: '', relatedName: '', totalAmount: 0, amount: 0, balance: 0 }));
  };

  const handleGrossAmountChange = (val: number) => { setFormData(prev => ({ ...prev, totalAmount: val, balance: val - (prev.amount || 0) })); };
  const handlePaidAmountChange = (val: number) => { setFormData(prev => ({ ...prev, amount: val, balance: (prev.totalAmount || 0) - val })); };

  // ... helper functions for payment/receipts ...
  const generateProfessionalReceipt = (t: Partial<Transaction>, receiptId: string) => {
    const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a5' });
    const primaryColor: [number, number, number] = [63, 81, 181];
    const secondaryColor: [number, number, number] = [100, 116, 139];
    
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]); doc.rect(0, 0, 148, 30, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(16); doc.setFont("helvetica", "bold"); doc.text("OFFICIAL RECEIPT", 74, 12, { align: "center" });
    doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.text(financeSettings.schoolName.toUpperCase(), 74, 18, { align: "center" }); doc.text(`RECEIPT #: ${receiptId?.substring(0, 12).toUpperCase()}`, 74, 24, { align: "center" });

    const startY = 40;
    doc.setTextColor(0, 0, 0); doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.text("DATE:", 95, startY); doc.setFont("helvetica", "normal"); doc.text(t.date || new Date().toISOString().split('T')[0], 110, startY);

    doc.setDrawColor(200, 200, 200); doc.setFillColor(250, 250, 250); doc.roundedRect(10, startY + 5, 128, 25, 2, 2, 'FD');
    doc.setFontSize(8); doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]); doc.text("RECEIVED FROM", 15, startY + 10);
    doc.setFontSize(11); doc.setTextColor(0, 0, 0); doc.setFont("helvetica", "bold"); doc.text(t.relatedName || 'Unknown Payer', 15, startY + 18);
    doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.text(`Payment Method: ${t.paymentMethod || 'Cash'}`, 15, startY + 24);

    autoTable(doc, {
      startY: startY + 35, head: [['Description', 'Category', 'Amount']],
      body: [[t.description || 'Tuition Fee Payment', t.category || 'General', `${financeSettings.currencySymbol}${(t.amount || 0).toLocaleString()}`]],
      theme: 'grid', headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold', halign: 'center' },
      bodyStyles: { textColor: 0, halign: 'center', cellPadding: 3 },
      columnStyles: { 0: { halign: 'left', cellWidth: 'auto' }, 2: { halign: 'right', fontStyle: 'bold' } }, styles: { fontSize: 9 }
    });

    let finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]); doc.setLineWidth(0.5); doc.line(10, finalY, 138, finalY); finalY += 8;
    const rightColX = 90; const valueColX = 138;

    doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.text("Total Bill:", rightColX, finalY); doc.text(`${financeSettings.currencySymbol}${(t.totalAmount || 0).toLocaleString()}`, valueColX, finalY, { align: "right" });
    if (financeSettings.taxRate > 0) {
        finalY += 6; const taxAmount = (t.totalAmount || 0) * (financeSettings.taxRate / 100);
        doc.text(`${financeSettings.taxName} (${financeSettings.taxRate}%):`, rightColX, finalY); doc.text(`${financeSettings.currencySymbol}${taxAmount.toLocaleString()}`, valueColX, finalY, { align: "right" });
    }
    finalY += 6; doc.text("Amount Paid:", rightColX, finalY); doc.setFont("helvetica", "bold"); doc.text(`${financeSettings.currencySymbol}${(t.amount || 0).toLocaleString()}`, valueColX, finalY, { align: "right" });
    finalY += 6; doc.setFont("helvetica", "normal"); doc.text("Balance Due:", rightColX, finalY); doc.setTextColor(220, 38, 38); doc.text(`${financeSettings.currencySymbol}${(t.balance || 0).toLocaleString()}`, valueColX, finalY, { align: "right" });

    const footerY = 180;
    doc.setTextColor(0, 0, 0); doc.setLineWidth(0.3); doc.setDrawColor(100, 100, 100); doc.line(15, footerY, 65, footerY); doc.setFontSize(7); doc.text("Authorized Signature", 40, footerY + 4, { align: "center" });
    doc.setFontSize(8); doc.setFont("helvetica", "italic"); doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]); doc.text(financeSettings.receiptFooter, 74, 200, { align: "center" }); doc.text("This receipt is system generated.", 74, 204, { align: "center" });
    doc.save(`Receipt_${receiptId}.pdf`);
  };

  const generateReceipt = () => generateProfessionalReceipt(formData, draftId);

  const handleSaveTransaction = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.description) {
      alert('Please provide a description or select an entity.');
      return;
    }

    const finalAmount = Number(formData.amount) || 0;
    const finalTotal = Number(formData.totalAmount) || finalAmount;
    const finalBalance = Math.max(0, finalTotal - finalAmount);

    const newTx: Transaction = {
      id: draftId || ('REC-' + Math.random().toString(36).substr(2, 6).toUpperCase()),
      date: formData.date || new Date().toISOString().split('T')[0],
      description: formData.description,
      amount: finalAmount,
      totalAmount: finalTotal,
      balance: finalBalance,
      type: (formData.type as 'Income' | 'Expense' | 'Payroll') || 'Income',
      category: formData.category || (formData.type === 'Income' ? 'Tuition' : formData.type === 'Expense' ? 'Maintenance' : 'Salary'),
      relatedName: formData.relatedName || 'General Entity',
      personId: formData.personId || '',
      paymentMethod: (formData.paymentMethod as any) || 'Cash',
      reference: formData.reference || draftId,
      status: finalBalance <= 0 ? 'Settled' : (finalAmount === 0 ? 'Pending' : 'Settled'),
      isArchived: false,
    };

    addTransaction(newTx);
    if (logAction) {
      logAction('CREATE', 'Financial Record', `Created ${newTx.type} record ${newTx.id} of ${financeSettings.currencySymbol}${newTx.amount}`);
    }
    setIsModalOpen(false);
  };
  const generateTransactionReceipt = (t: Transaction) => generateProfessionalReceipt(t, t.id);
  const generatePersonStatement = () => {
    if (!selectedPerson || !personFinancials) return;
    const doc = new jsPDF(); const primary = [30, 64, 175] as [number, number, number];
    doc.setFillColor(primary[0], primary[1], primary[2]); doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(22); doc.text("STATEMENT OF ACCOUNT", 14, 20); doc.setFontSize(10); doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30); doc.text(financeSettings.schoolName.toUpperCase(), 140, 20, { align: 'right' });
    doc.setTextColor(0, 0, 0); doc.setFontSize(14); doc.setFont('helvetica', 'bold'); doc.text(selectedPerson.name, 14, 55); doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.text(`${selectedPerson.type} ID: ${selectedPerson.subtext}`, 14, 62);
    doc.setDrawColor(200);
    doc.setFillColor(245, 245, 245);
    doc.rect(130, 50, 65, 25, 'FD');
    doc.setFontSize(9);
    doc.text("Total Paid:", 135, 58);
    doc.text(`${financeSettings.currencySymbol}${personFinancials.totalPaid.toLocaleString()}`, 190, 58, { align: 'right' });
    if (selectedPerson.type === 'Student') { doc.text("Outstanding Balance:", 135, 68); doc.setTextColor(220, 0, 0); doc.text(`${financeSettings.currencySymbol}${personFinancials.balance.toLocaleString()}`, 190, 68, { align: 'right' }); }
    doc.setTextColor(0);
    autoTable(doc, { startY: 85, head: [['Date', 'Description', 'Type', 'Amount', 'Status']], body: personFinancials.history.map(t => [t.date, t.description, t.category, `${financeSettings.currencySymbol}${t.amount.toLocaleString()}`, t.status || '-']), theme: 'grid', headStyles: { fillColor: primary } });
    doc.save(`Statement_${selectedPerson.name.replace(/\s+/g, '_')}.pdf`);
  };

  const exportReportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Who', 'Description', 'Amount', 'Status'];
    const rows = reportData.items.map(t => [t.date, t.type, t.category, t.relatedName || 'External', `"${t.description}"`, t.amount, t.status || 'Settled']);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `Institutional_${reportType}_Report_${reportTimeframe}.csv`; link.click();
  };

  const exportReportPDF = () => {
    const doc = new jsPDF('landscape');
    const primary = [30, 64, 175] as [number, number, number];
    doc.setFillColor(primary[0], primary[1], primary[2]); doc.rect(0, 0, 297, 45, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(22); doc.text(`FINANCIAL INTELLIGENCE REPORT: ${reportType.toUpperCase()}`, 14, 22);
    doc.setFontSize(10); doc.text(`Range: ${reportStartDate} to ${reportEndDate} | Generated: ${new Date().toLocaleString()}`, 14, 32);
    doc.text(`${financeSettings.schoolName.toUpperCase()} - OFFICIAL AUDIT`, 14, 38);
    
    // Summary Stats in PDF
    doc.setFontSize(11); doc.setFont("helvetica", "bold");
    doc.text(`Total Income: ${financeSettings.currencySymbol}${reportData.totalMoneyIn.toLocaleString()}`, 200, 22);
    doc.text(`Total Expense: ${financeSettings.currencySymbol}${reportData.totalMoneyOut.toLocaleString()}`, 200, 28);
    doc.text(`Net Position: ${financeSettings.currencySymbol}${reportData.net.toLocaleString()}`, 200, 34);

    autoTable(doc, {
      startY: 55, head: [['Date', 'Type', 'Category', 'Entity', 'Description', 'Amount']],
      body: reportData.items.map(t => [t.date, t.type, t.category, t.relatedName || 'External', t.description, `${financeSettings.currencySymbol}${t.amount.toLocaleString()}`]),
      theme: 'grid', headStyles: { fillColor: primary }
    });
    doc.save(`Institutional_${reportType}_Report.pdf`);
  };

  const exportClosingReportPDF = (periodData?: AccountingPeriod) => {
    const doc = new jsPDF();
    const primary: [number, number, number] = [79, 70, 229];
    const isHistorical = !!periodData;
    const income = isHistorical ? periodData.totalIncome : closingStats.income;
    const expense = isHistorical ? periodData.totalExpense : closingStats.expense;
    const name = isHistorical ? periodData.name : closingName;
    const start = isHistorical ? periodData.startDate : closingStartDate;
    const end = isHistorical ? periodData.endDate : closingEndDate;
    doc.setFillColor(primary[0], primary[1], primary[2]); doc.rect(0, 0, 210, 50, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(22); doc.text("PERIOD SUMMARY REPORT", 15, 25);
    doc.setFontSize(10); doc.text(`Dates: ${start} to ${end}`, 15, 35);
    doc.text(`Institutional Archive: ${name}`, 15, 41);
    autoTable(doc, {
      startY: 60,
      head: [['Metric', 'Value']],
      body: [['Total Money Received', `${financeSettings.currencySymbol}${income.toLocaleString()}`], ['Total Money Spent', `${financeSettings.currencySymbol}${expense.toLocaleString()}`], ['Net Position (Balance)', `${financeSettings.currencySymbol}${(income - expense).toLocaleString()}`], ['Authorization Signature', isHistorical ? periodData.closedBy : 'System Operator']],
      theme: 'grid', headStyles: { fillColor: primary }
    });
    doc.save(`Report_${name.replace(/\s/g, '_')}.pdf`);
  };

  const handleConfirmClose = () => {
    closeAccountingPeriod({
        name: closingName,
        startDate: closingStartDate,
        endDate: closingEndDate,
        archive: true, 
        link: true
    });
    setIsClosingModalOpen(false);
    // Reset defaults for next month
    const nextStart = new Date(closingEndDate);
    nextStart.setDate(nextStart.getDate() + 1);
    const nextEnd = new Date(nextStart);
    nextEnd.setMonth(nextEnd.getMonth() + 1);
    nextEnd.setDate(0);
    
    setClosingStartDate(nextStart.toISOString().split('T')[0]);
    setClosingEndDate(nextEnd.toISOString().split('T')[0]);
    setClosingName(`Monthly Totals - ${nextStart.toLocaleString('default', { month: 'long', year: 'numeric' })}`);
  };

  // Payment Logic
  const handleSavePaymentIntegration = (e: React.FormEvent) => { e.preventDefault(); let updatedIntegrations = [...(localSettings.paymentIntegrations || [])]; if (editingPaymentId) { updatedIntegrations = updatedIntegrations.map(p => p.id === editingPaymentId ? { ...p, ...paymentFormData } as PaymentIntegration : p); } else { updatedIntegrations.push({ ...paymentFormData, id: crypto.randomUUID() } as PaymentIntegration); } setLocalSettings({ ...localSettings, paymentIntegrations: updatedIntegrations }); setIsPaymentModalOpen(false); };
  const handleDeletePayment = (id: string) => { setLocalSettings({ ...localSettings, paymentIntegrations: localSettings.paymentIntegrations.filter(p => p.id !== id) }); };
  const handleOpenAddPayment = () => { setEditingPaymentId(null); setPaymentFormData({ providerName: 'Zaad', type: 'Mobile Money', accountName: '', accountNumber: '', apiKey: '', merchantId: '', customCode: '', status: 'Active' }); setIsPaymentModalOpen(true); };
  const handleEditPayment = (integration: PaymentIntegration) => { setEditingPaymentId(integration.id); setPaymentFormData(integration); setIsPaymentModalOpen(true); };
  const handleCodeUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = (ev) => { setPaymentFormData(prev => ({ ...prev, customCode: ev.target?.result as string })); }; reader.readAsText(file); };

  const exportLedgerCSV = () => {
    const headers = ['Date', 'Category', 'Description', 'Who', 'Amount', 'Type'];
    const rows = filteredLedger.map(t => [t.date, t.category, t.description, t.relatedName || 'External', t.amount, t.type]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `Recent_Payments.csv`; link.click();
    setIsLedgerExportOpen(false);
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      {/* ... header ... */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm relative overflow-hidden flex flex-col gap-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
           <div className="flex items-center gap-6">
              <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20">
                 <Landmark size={40} />
              </div>
              <div>
                 <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Finance Management</h2>
                 <p className="text-sm text-gray-500 font-medium italic">Keep track of school income, expenses, and monthly reports</p>
              </div>
           </div>
           
           <Button 
              onClick={() => { setFormData(initialFormData); setDraftId('REC-' + Math.random().toString(36).substr(2, 6).toUpperCase()); setIsModalOpen(true); }} 
              className="h-16 px-12 rounded-2xl shadow-2xl shadow-indigo-500/20 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-[0.2em] transition-all active:scale-95 group shrink-0"
           >
              <Plus size={24} className="mr-3 group-hover:rotate-90 transition-transform" /> Add New Record
           </Button>
        </div>

        {/* Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-gray-50 dark:border-slate-700 relative z-10">
          <div className="flex flex-wrap bg-gray-50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-inner">
             {[
                { id: 'Overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'Payment List', label: 'Payment List', icon: ListOrdered },
                { id: 'Search by Person', label: 'Search by Person', icon: User },
                { id: 'Download Reports', label: 'Download Reports', icon: PieChartIcon },
                { id: 'Finish Month', label: 'Finish Month', icon: CalendarCheck },
                { id: 'Settings', label: 'Settings', icon: Settings }
             ].filter(t => allowedTabs.includes(t.id as any)).map(tab => (
                <button 
                  key={tab.id} 
                  onClick={() => setActiveView(tab.id as FinanceTab)} 
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    activeView === tab.id 
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-md border border-slate-100 dark:border-slate-700' 
                    : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                   <tab.icon size={16} />
                   {tab.label}
                </button>
             ))}
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none transition-transform group-hover:scale-110"><DollarSign size={400} /></div>
      </div>

      {/* Overview Tab */}
      {activeView === 'Overview' && (
        <div className="space-y-8 animate-in fade-in duration-700">
           {/* ... existing Overview content ... */}
           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
                 <div className="flex items-center gap-4 mb-6"><div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform"><ArrowUpRight size={24}/></div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Money In (Income)</p></div>
                 <h3 className="text-4xl font-black text-gray-900 dark:text-white tabular-nums tracking-tighter">{financeSettings.currencySymbol}{globalStats.income.toLocaleString()}</h3>
              </div>
              <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
                 <div className="flex items-center gap-4 mb-6"><div className="p-3 bg-rose-50 dark:bg-rose-900/30 text-rose-600 rounded-2xl group-hover:scale-110 transition-transform"><ArrowDownRight size={24}/></div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Money Out (Expenses)</p></div>
                 <h3 className="text-4xl font-black text-gray-900 dark:text-white tabular-nums tracking-tighter">{financeSettings.currencySymbol}{globalStats.expense.toLocaleString()}</h3>
              </div>
              <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all border-b-8 border-b-indigo-600">
                 <div className="flex items-center gap-4 mb-6"><div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform"><Scale size={24}/></div><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Money Remaining</p></div>
                 <h3 className={`text-4xl font-black tabular-nums tracking-tighter ${globalStats.net >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>{financeSettings.currencySymbol}{globalStats.net.toLocaleString()}</h3>
              </div>
           </div>
           {/* ... Charts ... */}
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-12 rounded-[4rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
                {/* ... Chart code ... */}
                <div className="flex-1 min-h-0">
                   <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                         <defs>
                            <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                               <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                         </defs>
                         <RechartsGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                         <RechartsXAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900}} />
                         <RechartsYAxis hide />
                         <RechartsTooltip cursor={{stroke: '#6366f1', strokeWidth: 2}} contentStyle={{borderRadius: '1.5rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)'}} />
                         <Area type="monotone" dataKey="net" stroke="#6366f1" strokeWidth={6} fillOpacity={1} fill="url(#colorNet)" />
                      </AreaChart>
                   </ResponsiveContainer>
                </div>
              </div>
              {/* ... Pie Chart ... */}
              <div className="bg-white dark:bg-slate-800 p-10 rounded-[4rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
                {/* ... Pie Chart code ... */}
                <div className="flex-1 min-h-0 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={incomeCategoryData} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={8} dataKey="value" stroke="none">
                        {incomeCategoryData.map((entry, index) => (<Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />))}
                      </Pie>
                      <RechartsTooltip contentStyle={{borderRadius: '1rem', border: 'none'}} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
           </div>
        </div>
      )}

      {/* FINISH MONTH TAB */}
      {activeView === 'Finish Month' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4">
           {/* Header */}
           <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-5">
                 <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20">
                    <CalendarCheck size={32} />
                 </div>
                 <div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Period Closure Protocol</h2>
                    <p className="text-sm text-gray-500 font-medium italic">Lock financial cycles and generate official audit archives</p>
                 </div>
              </div>
              <div className="px-6 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl font-black text-xs uppercase tracking-widest border border-indigo-100">
                 System Cycle: Active
              </div>
           </div>

           <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Closing Action Panel */}
              <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm space-y-8">
                 <div className="flex items-center gap-3 border-b dark:border-slate-700 pb-4">
                    <div className="p-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 rounded-xl"><Lock size={18} /></div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white">Close & Archive Period</h3>
                 </div>

                 <div className="space-y-5">
                    <Input label="Period Designation" placeholder="e.g. Fiscal Month - October 2023" value={closingName} onChange={e => setClosingName(e.target.value)} />
                    <div className="grid grid-cols-2 gap-5">
                       <Input label="Cycle Start" type="date" value={closingStartDate} onChange={e => setClosingStartDate(e.target.value)} />
                       <Input label="Cycle End" type="date" value={closingEndDate} onChange={e => setClosingEndDate(e.target.value)} />
                    </div>
                 </div>

                 {/* Real-time Preview Stats */}
                 <div className="bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 space-y-4">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><Eye size={14}/> Preliminary Audit Preview</h4>
                    <div className="grid grid-cols-3 gap-4 text-center">
                       <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest block mb-1">Inflow</span>
                          <span className="text-sm font-black text-gray-900 dark:text-white">{financeSettings.currencySymbol}{closingStats.income.toLocaleString()}</span>
                       </div>
                       <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                          <span className="text-[9px] font-black text-rose-600 uppercase tracking-widest block mb-1">Outflow</span>
                          <span className="text-sm font-black text-gray-900 dark:text-white">{financeSettings.currencySymbol}{closingStats.expense.toLocaleString()}</span>
                       </div>
                       <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-indigo-100 dark:border-slate-700">
                          <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest block mb-1">Net</span>
                          <span className="text-sm font-black text-gray-900 dark:text-white">{financeSettings.currencySymbol}{closingStats.net.toLocaleString()}</span>
                       </div>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-gray-400">
                       <FileText size={12} /> {closingStats.count} Transactions pending archive
                    </div>
                 </div>

                 <div className="pt-4">
                    <Button onClick={() => setIsClosingModalOpen(true)} disabled={closingStats.count === 0} className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-3">
                       <Lock size={18} /> Seal & Archive Period
                    </Button>
                    <p className="text-[10px] text-gray-400 text-center mt-3 font-medium">This action generates an immutable snapshot.</p>
                 </div>
              </div>

              {/* Historical Archives */}
              <div className="space-y-6">
                 <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 flex items-center gap-2"><FolderLock size={14} className="text-indigo-500" /> Archival Vault</h3>
                 <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden min-h-[400px]">
                    <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
                       {accountingPeriods.length > 0 ? (
                          <div className="divide-y divide-gray-50 dark:divide-slate-800">
                             {accountingPeriods.map(period => (
                                <div key={period.id} className="p-6 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors group">
                                   <div className="flex justify-between items-start mb-3">
                                      <div>
                                         <h4 className="text-sm font-black text-gray-900 dark:text-white">{period.name}</h4>
                                         <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-tighter mt-0.5">{period.startDate} — {period.endDate}</p>
                                      </div>
                                      <div className={`px-3 py-1 rounded-lg border text-[10px] font-black ${period.netBalance >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                         {financeSettings.currencySymbol}{period.netBalance.toLocaleString()}
                                      </div>
                                   </div>
                                   <div className="flex justify-between items-center">
                                      <div className="flex items-center gap-2 text-[9px] font-bold text-gray-400">
                                         <UserCircle size={12} /> Closed by {period.closedBy}
                                      </div>
                                      <button onClick={() => exportClosingReportPDF(period)} className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-xl hover:scale-110 transition-transform opacity-0 group-hover:opacity-100">
                                         <Download size={16} />
                                      </button>
                                   </div>
                                </div>
                             ))}
                          </div>
                       ) : (
                          <div className="flex flex-col items-center justify-center h-[400px] text-center opacity-40">
                             <FolderLock size={48} className="mb-4 text-gray-300" />
                             <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Vault Empty</p>
                          </div>
                       )}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* DOWNLOAD REPORTS TAB */}
      {activeView === 'Download Reports' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4">
           {/* Reporting Header & Control Panel */}
           <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-8 border-b dark:border-slate-700 pb-8">
                 <div className="flex items-center gap-5">
                    <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20">
                       <BarChart4 size={32} />
                    </div>
                    <div>
                       <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Financial Intelligence Center</h2>
                       <p className="text-sm text-gray-500 font-medium italic">Generate institutional audit reports and performance summaries</p>
                    </div>
                 </div>
                 
                 <div className="flex flex-wrap gap-3">
                    <Button onClick={exportReportPDF} className="h-12 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2">
                       <FileBadge size={18} /> Export Board PDF
                    </Button>
                    <Button onClick={exportReportCSV} variant="secondary" className="h-12 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-indigo-100 hover:bg-indigo-50 text-indigo-600 transition-all flex items-center gap-2">
                       <FileText size={18} /> Export Data CSV
                    </Button>
                 </div>
              </div>

              {/* Advanced Filter Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 p-6 bg-gray-50 dark:bg-slate-900/50 rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-inner">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Report Scope</label>
                    <Select 
                       value={reportTimeframe} 
                       onChange={e => setReportTimeframe(e.target.value)} 
                       options={timeframeOptions} 
                       className="mb-0 h-[52px] bg-white dark:bg-slate-800 font-bold" 
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Data Sector</label>
                    <Select 
                       value={reportType} 
                       onChange={e => setReportType(e.target.value as ReportType)} 
                       options={[{value: 'Full', label: 'Full Ledger (All)'}, {value: 'Income', label: 'Revenue Only'}, {value: 'Expense', label: 'Expenditures Only'}, {value: 'Payroll', label: 'Payroll Only'}]} 
                       className="mb-0 h-[52px] bg-white dark:bg-slate-800 font-bold" 
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Start Date</label>
                    <input type="date" className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none" value={reportStartDate} onChange={e => { setReportStartDate(e.target.value); setReportTimeframe('Custom'); }} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">End Date</label>
                    <input type="date" className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none" value={reportEndDate} onChange={e => { setReportEndDate(e.target.value); setReportTimeframe('Custom'); }} />
                 </div>
              </div>
           </div>

           {/* Visualization & Summary Block */}
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Executive Summary Card */}
              <div className="lg:col-span-1 bg-gradient-to-br from-indigo-900 to-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
                 <div className="relative z-10 space-y-6">
                    <div>
                       <h3 className="text-xl font-black uppercase tracking-tight mb-1">Executive Summary</h3>
                       <p className="text-xs text-indigo-200 font-medium opacity-80">{reportStartDate} — {reportEndDate}</p>
                    </div>
                    
                    <div className="space-y-4">
                       <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Total Revenue</p>
                          <p className="text-2xl font-black text-emerald-400">{financeSettings.currencySymbol}{reportData.totalMoneyIn.toLocaleString()}</p>
                       </div>
                       <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Total Expenditure</p>
                          <p className="text-2xl font-black text-rose-400">{financeSettings.currencySymbol}{reportData.totalMoneyOut.toLocaleString()}</p>
                       </div>
                       <div className={`p-4 rounded-2xl backdrop-blur-md border border-white/10 ${reportData.net >= 0 ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-rose-500/20 border-rose-500/30'}`}>
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Net Position</p>
                          <p className="text-3xl font-black">{financeSettings.currencySymbol}{reportData.net.toLocaleString()}</p>
                       </div>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                       <p className="text-xs font-medium leading-relaxed opacity-90">
                          {reportData.net >= 0 
                             ? "Financial trajectory represents a surplus. Recommend allocating excess reserves to departmental upgrades." 
                             : "Deficit detected for this period. Review discretionary spending immediately."}
                       </p>
                    </div>
                 </div>
                 <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><Target size={200} /></div>
              </div>

              {/* Dynamic Chart */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
                 <div className="flex justify-between items-center mb-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><LineChart size={16} className="text-indigo-500"/> Trend Analysis</h4>
                    <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">{reportData.chartData.length} Data Points</span>
                 </div>
                 <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={reportData.chartData}>
                          <RechartsGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <RechartsXAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                          <RechartsYAxis stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                          <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} />
                          <RechartsLegend iconType="circle" />
                          <Bar name="Income" dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                          <Bar name="Expense" dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>

           {/* Preview Table */}
           <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/50 flex justify-between items-center">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><FileText size={16} /> Report Ledger Preview</h4>
                 <span className="text-[10px] font-bold text-gray-500">{reportData.items.length} Records Found</span>
              </div>
              <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
                 <table className="w-full text-left">
                    <thead className="bg-white dark:bg-slate-800 sticky top-0 z-10 border-b dark:border-slate-700">
                       <tr>
                          <th className="px-8 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                          <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Entity / Payer</th>
                          <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                          <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Description</th>
                          <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Amount</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                       {reportData.items.map(t => (
                          <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                             <td className="px-8 py-4 text-xs font-mono font-bold text-gray-500">{t.date}</td>
                             <td className="px-6 py-4 text-xs font-bold text-gray-900 dark:text-white">{t.relatedName || 'External'}</td>
                             <td className="px-6 py-4"><span className="px-2 py-1 rounded text-[9px] font-black uppercase bg-gray-100 dark:bg-slate-700 text-gray-500 border border-gray-200 dark:border-slate-600">{t.category}</span></td>
                             <td className="px-6 py-4 text-xs font-medium text-gray-500 truncate max-w-[200px]">{t.description}</td>
                             <td className={`px-6 py-4 text-right text-xs font-black ${t.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {t.type === 'Income' ? '+' : '-'}{financeSettings.currencySymbol}{t.amount.toLocaleString()}
                             </td>
                          </tr>
                       ))}
                       {reportData.items.length === 0 && (
                          <tr><td colSpan={5} className="py-20 text-center opacity-30 italic">No transactions found for this period.</td></tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      )}

      {/* SEARCH BY PERSON TAB - NEW ENHANCED DESIGN */}
      {activeView === 'Search by Person' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4">
           {/* Person Search Card */}
           <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden transition-all duration-300">
              <div className="relative w-full max-w-2xl group z-10">
                 <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={24} />
                 <input 
                    type="text" 
                    placeholder="Search for Student or Staff by Name, ID, or Email..." 
                    className="w-full pl-16 pr-6 py-5 rounded-full border-2 border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-lg font-bold shadow-inner focus:ring-8 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                    value={personSearchQuery}
                    onChange={e => { setPersonSearchQuery(e.target.value); if (!e.target.value) setSelectedPerson(null); }}
                 />
                 {/* Results Dropdown */}
                 {personSearchQuery && !selectedPerson && (
                    <div className="absolute top-full left-6 right-6 mt-2 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 max-h-[300px] overflow-y-auto z-50 p-2 animate-in fade-in zoom-in-95 custom-scrollbar">
                       {filteredPeople.length > 0 ? filteredPeople.map(p => (
                          <button key={p.id} onClick={() => { setSelectedPerson(p); setPersonSearchQuery(''); }} className="w-full text-left p-4 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-2xl flex items-center gap-4 transition-colors group">
                             <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm ${p.type === 'Student' ? 'bg-indigo-100 text-indigo-600' : 'bg-amber-100 text-amber-600'}`}>
                                {p.name[0]}
                             </div>
                             <div>
                                <p className="font-bold text-gray-900 dark:text-white">{p.name}</p>
                                <p className="text-[10px] text-gray-500 uppercase font-black tracking-wider">{p.type} • {p.subtext}</p>
                             </div>
                             <ArrowRight size={16} className="ml-auto text-gray-300 group-hover:text-indigo-500 transition-colors" />
                          </button>
                       )) : (
                          <div className="p-8 text-center text-gray-400 font-bold text-sm italic">No matching records found in registry.</div>
                       )}
                    </div>
                 )}
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                 System Registry: {allPeople.length} Identities Indexed
              </p>
              {/* Background Decor */}
              <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none"><User size={200} /></div>
           </div>

           {/* Selected Person Dashboard */}
           {selectedPerson && personFinancials && (
              <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-500">
                 {/* Profile Header */}
                 <div className="bg-indigo-600 dark:bg-slate-800 rounded-[3rem] p-10 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
                    <div className="flex items-center gap-6 relative z-10">
                       <div className="w-24 h-24 rounded-[2rem] bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-black shadow-inner">
                          {selectedPerson.name[0]}
                       </div>
                       <div>
                          <div className="flex gap-3 mb-2">
                             <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-sm border border-white/10">{selectedPerson.type} Profile</span>
                             <span className="px-3 py-1 bg-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-sm border border-emerald-400/30 text-emerald-100">Active Status</span>
                          </div>
                          <h2 className="text-4xl font-black tracking-tighter leading-none mb-1">{selectedPerson.name}</h2>
                          <p className="text-indigo-100 font-bold opacity-80">{selectedPerson.subtext}</p>
                       </div>
                    </div>
                    
                    <div className="flex gap-4 relative z-10">
                       <Button onClick={generatePersonStatement} className="bg-white text-indigo-600 hover:bg-indigo-50 h-14 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg border-none flex items-center gap-2">
                          <Printer size={18} /> Print Statement
                       </Button>
                       <Button onClick={() => { handleModalEntityChange(selectedPerson.id); setIsModalOpen(true); }} className="bg-indigo-500 hover:bg-indigo-400 text-white h-14 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg border border-indigo-400 flex items-center gap-2">
                          <Plus size={18} /> New Transaction
                       </Button>
                    </div>
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 pointer-events-none"><Wallet size={300} /></div>
                 </div>

                 {/* Financial Summary Cards */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {selectedPerson.type === 'Student' && (
                       <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center text-center gap-2">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Invoiced</p>
                          <p className="text-3xl font-black text-gray-900 dark:text-white">{financeSettings.currencySymbol}{personFinancials.totalBilled.toLocaleString()}</p>
                       </div>
                    )}
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center text-center gap-2">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Paid</p>
                       <p className="text-3xl font-black text-emerald-600">{financeSettings.currencySymbol}{personFinancials.totalPaid.toLocaleString()}</p>
                    </div>
                    {selectedPerson.type === 'Student' && (
                       <div className={`bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border shadow-sm flex flex-col items-center text-center gap-2 ${personFinancials.balance > 0 ? 'border-rose-100 bg-rose-50/10' : 'border-emerald-100 bg-emerald-50/10'}`}>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Outstanding Balance</p>
                          <p className={`text-4xl font-black ${personFinancials.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{financeSettings.currencySymbol}{personFinancials.balance.toLocaleString()}</p>
                       </div>
                    )}
                 </div>

                 {/* Transaction Ledger Table */}
                 <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-8 py-6 border-b dark:border-slate-700 flex justify-between items-center">
                       <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2"><HistoryIcon size={16} /> Financial Ledger</h4>
                       <span className="text-[10px] font-bold bg-gray-100 dark:bg-slate-700 px-3 py-1 rounded-full text-gray-500">
                          {personFinancials.transactions.length} Records
                       </span>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                       <table className="w-full text-left">
                          <thead className="bg-gray-50 dark:bg-slate-900/50 sticky top-0 z-10 border-b dark:border-slate-700">
                             <tr>
                                <th className="px-8 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                                <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">Description</th>
                                <th className="px-6 py-4 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Amount</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                             {personFinancials.transactions.map(t => (
                                <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                                   <td className="px-8 py-4 text-xs font-mono font-bold text-gray-500">{t.date}</td>
                                   <td className="px-6 py-4"><span className="px-2 py-1 rounded text-[9px] font-black uppercase bg-gray-100 dark:bg-slate-700 text-gray-500 border border-gray-200 dark:border-slate-600">{t.category}</span></td>
                                   <td className="px-6 py-4 text-xs font-medium text-gray-500 truncate max-w-[200px]">{t.description}</td>
                                   <td className={`px-6 py-4 text-right text-xs font-black ${t.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                      {t.type === 'Income' ? '+' : '-'}{financeSettings.currencySymbol}{t.amount.toLocaleString()}
                                   </td>
                                </tr>
                             ))}
                             {personFinancials.transactions.length === 0 && (
                                <tr><td colSpan={4} className="py-12 text-center opacity-30 italic">No history found.</td></tr>
                             )}
                          </tbody>
                       </table>
                    </div>
                 </div>
              </div>
           )}
        </div>
      )}
      {/* Payment List Tab */}
      {activeView === 'Payment List' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-500">
           <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shadow-inner">
                    <ListOrdered size={24} />
                 </div>
                 <div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Transaction Registry</h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Complete Financial History</p>
                 </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto">
                 <div className="relative group w-full sm:w-64">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search transactions..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border border-gray-200 dark:border-slate-700 text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                    />
                 </div>
                 <div className="flex items-center bg-gray-50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-800">
                    <button onClick={() => setActiveCategoryFilter('All')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCategoryFilter === 'All' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>All</button>
                    <button onClick={() => setActiveCategoryFilter('Income')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCategoryFilter === 'Income' ? 'bg-white dark:bg-slate-800 text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>Income</button>
                    <button onClick={() => setActiveCategoryFilter('Expense')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCategoryFilter === 'Expense' ? 'bg-white dark:bg-slate-800 text-rose-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>Expense</button>
                 </div>
              </div>
           </div>
           
           <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-700">
                       <tr>
                          <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">ID / Date</th>
                          <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Client / Type</th>
                          <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Description</th>
                          <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Amount</th>
                          <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                       {transactions
                         .filter(t => (activeCategoryFilter === 'All' || t.type === activeCategoryFilter) && 
                                      (t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                       (t.relatedName && t.relatedName.toLowerCase().includes(searchTerm.toLowerCase()))))
                         .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                         .map(t => (
                          <tr key={t.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/30 transition-colors group">
                             <td className="px-6 py-4">
                                <div className="font-mono text-xs font-bold text-gray-900 dark:text-white">{t.id.substring(0, 8)}</div>
                                <div className="text-[10px] font-black uppercase text-gray-400 mt-1">{t.date}</div>
                             </td>
                             <td className="px-6 py-4">
                                <div className="text-sm font-bold text-gray-900 dark:text-white">{t.relatedName || 'External Entity'}</div>
                                <div className="mt-1 flex items-center gap-2">
                                   <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${t.type === 'Income' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'}`}>{t.type}</span>
                                   <span className="text-[9px] font-black uppercase text-gray-400">{t.category}</span>
                                </div>
                             </td>
                             <td className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400 max-w-xs truncate">{t.description}</td>
                             <td className={`px-6 py-4 text-right text-sm font-black tabular-nums ${t.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {t.type === 'Income' ? '+' : '-'}{financeSettings.currencySymbol}{t.amount.toLocaleString()}
                             </td>
                             <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <button onClick={() => generateTransactionReceipt(t)} className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-colors" title="Print Receipt">
                                      <Printer size={16} />
                                   </button>
                                   <button onClick={() => { if(window.confirm('Delete this transaction?')) deleteTransaction(t.id); }} className="p-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 hover:bg-rose-100 rounded-xl transition-colors" title="Delete Record">
                                      <Trash2 size={16} />
                                   </button>
                                </div>
                             </td>
                          </tr>
                       ))}
                       {transactions.length === 0 && (
                          <tr><td colSpan={5} className="py-12 text-center text-gray-400 italic font-medium">No transactions found</td></tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeView === 'Settings' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-500 max-w-5xl mx-auto">
           <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-start gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shadow-inner">
                 <Settings size={32} />
              </div>
              <div>
                 <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Finance Configurations</h3>
                 <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">Manage institutional finance rules, taxation, and receipt formats</p>
              </div>
           </div>

           <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm">
             <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-8 flex items-center gap-3"><Building size={18} /> Global Billing Info</h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">School / Business Name</label>
                   <Input value={localSettings.schoolName} onChange={(e) => setLocalSettings({...localSettings, schoolName: e.target.value})} placeholder="E.g. Edubahsane University" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Currency Symbol</label>
                   <Input value={localSettings.currencySymbol} onChange={(e) => setLocalSettings({...localSettings, currencySymbol: e.target.value})} placeholder="$" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Currency Code</label>
                   <Input value={localSettings.currencyCode} onChange={(e) => setLocalSettings({...localSettings, currencyCode: e.target.value})} placeholder="USD" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Contact Phone (Receipts)</label>
                   <Input value={localSettings.contactPhone} onChange={(e) => setLocalSettings({...localSettings, contactPhone: e.target.value})} placeholder="+1 234 567 890" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Tax Name</label>
                   <Input value={localSettings.taxName} onChange={(e) => setLocalSettings({...localSettings, taxName: e.target.value})} placeholder="VAT / GST" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Tax Rate (%)</label>
                   <Input type="number" value={localSettings.taxRate} onChange={(e) => setLocalSettings({...localSettings, taxRate: parseFloat(e.target.value) || 0})} placeholder="0" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
                </div>
             </div>
             <div className="space-y-2 mt-8">
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Receipt Footer Text</label>
                 <Input value={localSettings.receiptFooter} onChange={(e) => setLocalSettings({...localSettings, receiptFooter: e.target.value})} placeholder="Thank you for your payment" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
             </div>
           </div>

           <div className="flex justify-end gap-4">
              <Button 
                 onClick={() => setLocalSettings(financeSettings)} 
                 className="h-14 px-8 rounded-2xl bg-black text-white hover:bg-gray-900 font-black uppercase text-[10px] tracking-widest border-none transition-colors"
              >
                 Discard Changes
              </Button>
              <Button 
                 onClick={() => updateFinanceSettings(localSettings)} 
                 className="h-14 px-12 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-500/20 border-none"
              >
                 Save Configurations
              </Button>
           </div>
        </div>
      )}
    </div>
  );
};