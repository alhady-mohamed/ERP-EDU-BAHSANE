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

export const Finance = () => {
  const { 
    transactions, students, instructors, systemUsers, accountingPeriods,
    addTransaction, deleteTransaction, 
    closeAccountingPeriod, canAccessTab, currentUser, financeSettings, updateFinanceSettings,
    logAction,
    theme, t
  } = useData();

  const isRTL = theme?.language === 'ar';

  // Navigation Logic
  const financeTabs: FinanceTab[] = ['Overview', 'Payment List', 'Search by Person', 'Download Reports', 'Finish Month', 'Settings'];
  const allowedTabs = financeTabs.filter(tab => {
    const permMap: Record<string, string> = {
      'Overview': 'Money Summary',
      'Payment List': 'Current Payments',
      'Search by Person': 'Find Trans History',
      'Download Reports': 'Money Summary',
      'Finish Month': 'Closing the Month',
      'Settings': 'Settings'
    };
    return canAccessTab('finance', permMap[tab]);
  });
  
  // State Logic for switching views
  const [activeView, setActiveView] = useState<FinanceTab>(allowedTabs[0] || 'Overview');
  const [overviewRange, setOverviewRange] = useState<'6M' | '12M'>('6M');
  const [overviewChartMode, setOverviewChartMode] = useState<'cashflow' | 'net'>('cashflow');
  const [overviewRecentFilter, setOverviewRecentFilter] = useState<'All' | 'Income' | 'Outflow'>('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'All' | string>('All');
  const [draftId, setDraftId] = useState('');

  useEffect(() => {
    if (!viewingTransaction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewingTransaction(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingTransaction]);
  
  // Search by Person States
  const [personSearchQuery, setPersonSearchQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState<{id: string, name: string, type: 'Student' | 'Staff', subtext: string, raw: any} | null>(null);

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
  const [closingName, setClosingName] = useState(() => `Monthly Totals - ${new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}`);
  const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);

  // Settings State
  const [localSettings, setLocalSettings] = useState(financeSettings);
  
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

  // Localized helper functions
  const getTabLabel = (tab: FinanceTab) => {
    switch (tab) {
      case 'Overview': return t('tabOverview');
      case 'Payment List': return t('tabPaymentList');
      case 'Search by Person': return t('tabSearchPerson');
      case 'Download Reports': return t('tabDownloadReports');
      case 'Finish Month': return t('tabFinishMonth');
      case 'Settings': return t('tabSettings');
      default: return tab;
    }
  };

  const getTypeLabel = (type: string) => {
    if (type === 'Income') return t('filterIncome');
    if (type === 'Expense') return t('filterExpense');
    if (type === 'Payroll') return t('filterPayroll');
    return type;
  };

  const getCategoryLabel = (category: string) => {
    const arMap: Record<string, string> = {
      Tuition: 'الرسوم الدراسية',
      Grants: 'المنح والتمويل',
      Donation: 'التبرعات والهبات',
      Services: 'خدمات الحرم الجامعي',
      Maintenance: 'الصيانة والإصلاحات',
      Supplies: 'المستلزمات المكتبية',
      Utilities: 'المرافق (كهرباء، مياه، شبكة)',
      Equipment: 'شراء المعدات والأجهزة',
      Events: 'الفعاليات والأنشطة',
      Marketing: 'التسويق والإعلان',
      Salary: 'الراتب الأساسي',
      Bonus: 'مكافأة الأداء',
      Stipend: 'البدلات والمخصصات',
      Benefits: 'التأمينات والمزايا',
      Other: 'أخرى'
    };
    const soMap: Record<string, string> = {
      Tuition: 'Lacagta Waxbarashada',
      Grants: 'Deeqaha & Maalgelinta',
      Donation: 'Tabarucaadka',
      Services: 'Adeegyada Xarunta',
      Maintenance: 'Dayactirka',
      Supplies: 'Qalabka Xafiiska',
      Utilities: 'Adeegyada Guud',
      Equipment: 'Qalabka',
      Events: 'Dhacdooyinka',
      Marketing: 'Suuqgeynta',
      Salary: 'Mushaharka Asaasiga ah',
      Bonus: 'Gunada Waxqabadka',
      Stipend: 'Gunnooyinka',
      Benefits: 'Faa\'iidooyinka',
      Other: 'Kale'
    };
    const amMap: Record<string, string> = {
      Tuition: 'የትምህርት ክፍያ',
      Grants: 'ዕርዳታ እና ድጋፍ',
      Donation: 'ስጦታዎች',
      Services: 'የግቢ አገልግሎቶች',
      Maintenance: 'ጥገና',
      Supplies: 'የቢሮ ዕቃዎች',
      Utilities: 'መሰረታዊ አገልግሎቶች',
      Equipment: 'ዕቃዎች ግዢ',
      Events: 'ዝግጅቶች',
      Marketing: 'ማስታወቂያ',
      Salary: 'መሰረታዊ ደመወዝ',
      Bonus: 'የአፈፃፀም ቦነስ',
      Stipend: 'አበል',
      Benefits: 'ጥቅማጥቅሞች',
      Other: 'ሌላ'
    };
    if (isRTL && arMap[category]) return arMap[category];
    if (theme?.language === 'so' && soMap[category]) return soMap[category];
    if (theme?.language === 'am' && amMap[category]) return amMap[category];
    return category;
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'Cash': return t('methodCash');
      case 'Bank Transfer': return t('methodBankTransfer');
      case 'Mobile Money': return t('methodMobileMoney');
      case 'Check':
      case 'Cheque': return t('methodCheque');
      default: return method;
    }
  };

  const formatCurrency = (amount: number, prefix: '+' | '-' | '' = '') => {
    const symbol = financeSettings.currencySymbol || '$';
    const num = Math.abs(amount).toLocaleString();
    if (isRTL) {
      return (
        <span dir="ltr" className="inline-flex items-center gap-1 font-mono font-black tabular-nums">
          {prefix && <span>{prefix}</span>}
          <span>{num}</span>
          <span className="text-[0.85em] font-sans opacity-90">{symbol}</span>
        </span>
      );
    }
    return (
      <span dir="ltr" className="inline-flex items-center gap-0.5 font-mono font-black tabular-nums">
        {prefix && <span>{prefix}</span>}
        <span className="text-[0.85em] font-sans opacity-90">{symbol}</span>
        <span>{num}</span>
      </span>
    );
  };

  const timeframeOptions = [
    { label: t('timeframeWeekly'), value: 'Weekly' },
    { label: t('timeframeMonthly'), value: 'Monthly' },
    { label: t('timeframeQuarterly'), value: 'Quarterly' },
    { label: t('timeframeAnnual'), value: 'Annual' },
    { label: t('timeframeCustom'), value: 'Custom' },
  ];

  const reportSectorOptions = [
    { value: 'Full', label: t('sectorFull') },
    { value: 'Income', label: t('sectorIncome') },
    { value: 'Expense', label: t('sectorExpense') },
    { value: 'Payroll', label: t('sectorPayroll') },
  ];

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
      const matchesCategory = activeCategoryFilter === 'All' || t.type === activeCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [activeTransactions, searchTerm, activeCategoryFilter]);

  // Dynamic calculations for Report Preview
  const reportData = useMemo(() => {
    const start = new Date(reportStartDate);
    const end = new Date(reportEndDate);
    
    let items = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= start && d <= end;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (reportType === 'Income') items = items.filter(t => t.type === 'Income');
    else if (reportType === 'Expense') items = items.filter(t => t.type === 'Expense');
    else if (reportType === 'Payroll') items = items.filter(t => t.type === 'Payroll');

    const totalMoneyIn = items.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const totalMoneyOut = items.filter(t => t.type !== 'Income').reduce((s, t) => s + t.amount, 0);
    
    const dailyMap: Record<string, {name: string, income: number, expense: number}> = {};
    items.forEach(t => {
      const d = t.date;
      if (!dailyMap[d]) dailyMap[d] = { name: d.slice(5), income: 0, expense: 0 };
      if (t.type === 'Income') dailyMap[d].income += t.amount;
      else dailyMap[d].expense += t.amount;
    });
    const chartData = Object.values(dailyMap).sort((a, b) => a.name.localeCompare(b.name)).slice(-14);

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

  // Cashflow & Net Trajectory Data (Year-safe monthly aggregation)
  const chartData = useMemo(() => {
    const monthCount = overviewRange === '12M' ? 12 : 6;
    const now = new Date();
    const months = Array.from({ length: monthCount }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString(isRTL ? 'ar' : 'default', { month: 'short' });
      return { key, name: monthCount === 12 ? `${label} '${String(d.getFullYear()).slice(2)}` : label };
    });

    const monthlyMap = months.reduce((acc, m) => {
      acc[m.key] = { name: m.name, income: 0, expense: 0, net: 0 };
      return acc;
    }, {} as Record<string, { name: string; income: number; expense: number; net: number }>);

    activeTransactions.forEach(tx => {
      const d = new Date(tx.date);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyMap[key]) {
        if (tx.type === 'Income') monthlyMap[key].income += tx.amount;
        else monthlyMap[key].expense += tx.amount;
        monthlyMap[key].net = monthlyMap[key].income - monthlyMap[key].expense;
      }
    });
    return Object.values(monthlyMap);
  }, [activeTransactions, overviewRange, isRTL]);

  // Pie Chart Data (sorted descending with share percentages)
  const incomeCategoryData = useMemo(() => {
    const totals: Record<string, number> = {};
    let grandTotal = 0;
    activeTransactions.filter(tx => tx.type === 'Income').forEach(tx => {
      totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
      grandTotal += tx.amount;
    });
    return Object.entries(totals)
      .map(([rawKey, value]) => ({
        rawKey,
        name: getCategoryLabel(rawKey),
        value,
        share: grandTotal > 0 ? Math.round((value / grandTotal) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value);
  }, [activeTransactions, isRTL, theme?.language]);

  // Comprehensive Overview Telemetry
  const overviewAnalytics = useMemo(() => {
    let operatingExpense = 0;
    let payrollExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    let payrollCount = 0;
    let pendingBalance = 0;
    let pendingCount = 0;
    let totalBilled = 0;

    const methodMap: Record<string, { method: string; count: number; total: number }> = {};
    const outflowCategoryMap: Record<string, number> = {};

    activeTransactions.forEach(tx => {
      if (tx.type === 'Income') {
        incomeCount++;
        totalBilled += tx.totalAmount && tx.totalAmount > 0 ? tx.totalAmount : tx.amount;
      } else if (tx.type === 'Payroll') {
        payrollExpense += tx.amount;
        payrollCount++;
        outflowCategoryMap[tx.category] = (outflowCategoryMap[tx.category] || 0) + tx.amount;
      } else {
        operatingExpense += tx.amount;
        expenseCount++;
        outflowCategoryMap[tx.category] = (outflowCategoryMap[tx.category] || 0) + tx.amount;
      }

      if ((tx.balance || 0) > 0 || tx.status === 'Pending') {
        pendingBalance += tx.balance || 0;
        pendingCount++;
      }

      const rawMethod = (tx.paymentMethod as string) === 'Cheque' ? 'Check' : (tx.paymentMethod || 'Cash');
      if (!methodMap[rawMethod]) {
        methodMap[rawMethod] = { method: rawMethod, count: 0, total: 0 };
      }
      methodMap[rawMethod].count += 1;
      methodMap[rawMethod].total += tx.amount;
    });

    const totalOutflow = operatingExpense + payrollExpense;
    const operatingMargin = globalStats.income > 0 ? (globalStats.net / globalStats.income) * 100 : 0;
    const collectionRate = totalBilled > 0 ? Math.min(100, (globalStats.income / totalBilled) * 100) : 100;

    const paymentMethods = Object.values(methodMap).sort((a, b) => b.total - a.total);
    const totalPaymentVolume = paymentMethods.reduce((sum, m) => sum + m.total, 0);

    const topOutflowCategories = Object.entries(outflowCategoryMap)
      .map(([rawKey, value]) => ({
        rawKey,
        name: getCategoryLabel(rawKey),
        value,
        share: totalOutflow > 0 ? Math.round((value / totalOutflow) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    const recentTransactions = activeTransactions
      .filter(tx => {
        if (overviewRecentFilter === 'Income') return tx.type === 'Income';
        if (overviewRecentFilter === 'Outflow') return tx.type !== 'Income';
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);

    return {
      operatingExpense,
      payrollExpense,
      totalOutflow,
      incomeCount,
      expenseCount,
      payrollCount,
      pendingBalance,
      pendingCount,
      operatingMargin,
      collectionRate,
      paymentMethods,
      totalPaymentVolume,
      topOutflowCategories,
      recentTransactions,
    };
  }, [activeTransactions, globalStats, overviewRecentFilter, isRTL, theme?.language]);

  const ovText = (key: string) => {
    const lang = theme?.language || 'en';
    const dict: Record<string, { en: string; so: string; ar: string; am: string }> = {
      cashflowMode: { en: 'Cashflow', so: 'Socodka Lacagta', ar: 'التدفق النقدي', am: 'የገንዘብ ፍሰት' },
      netMode: { en: 'Net Balance', so: 'Haraaga Saafiga', ar: 'صافي الرصيد', am: 'የተጣራ ቀሪ' },
      pendingReceivables: { en: 'Pending Balances', so: 'Baaqiga Sugaya', ar: 'الأرصدة المعلقة', am: 'ቀሪ ክፍያዎች' },
      accountsPending: { en: 'accounts pending', so: 'koontooyin sugaya', ar: 'حسابات معلقة', am: 'በመጠባበቅ ላይ' },
      allSettled: { en: 'All accounts settled', so: 'Dhammaan waa la bixiyay', ar: 'جميع الحسابات مسددة', am: 'ሁሉም ተከፍሏል' },
      entries: { en: 'entries', so: 'diiwaan', ar: 'سجل', am: 'መዝገቦች' },
      collectionRate: { en: 'collected', so: 'la ururiyay', ar: 'محصل', am: 'ተሰብስቧል' },
      operatingMargin: { en: 'Net margin', so: 'Faa’iidada saafiga', ar: 'صافي الهامش', am: 'የተጣራ ትርፍ' },
      surplusState: { en: 'Surplus', so: 'Dheeraad', ar: 'فائض', am: 'ትርፍ' },
      deficitState: { en: 'Deficit', so: 'Khasaare', ar: 'عجز', am: 'ጉድለት' },
      opsLabel: { en: 'Operations', so: 'Hawlgalka', ar: 'التشغيل', am: 'ሥራ ማስኬጃ' },
      payrollLabel: { en: 'Payroll', so: 'Mushaharka', ar: 'الرواتب', am: 'ደመወዝ' },
      outflowAllocation: { en: 'Expenditure Breakdown', so: 'Qaybinta Kharashka', ar: 'توزيع المصروفات', am: 'የወጪ ክፍፍል' },
      paymentChannels: { en: 'Payment Channels', so: 'Hababka Lacag-bixinta', ar: 'قنوات الدفع', am: 'የክፍያ መንገዶች' },
      recentTransactions: { en: 'Recent Transactions', so: 'Dhaqdhaqaaqa Ugu Dambeeyay', ar: 'أحدث المعاملات', am: 'የቅርብ ጊዜ ግብይቶች' },
      viewFullLedger: { en: 'View Full Ledger', so: 'Eeg Diiwaanka Oo Dhan', ar: 'عرض السجل الكامل', am: 'ሙሉ መዝገብ ይመልከቱ' },
      outflowFilter: { en: 'Outflow', so: 'Kharash & Mushahar', ar: 'المصروفات', am: 'ወጪ' },
      noIncomeRecorded: { en: 'No income categories recorded yet.', so: 'Weli dakhli lama diiwaangelin.', ar: 'لا توجد إيرادات مسجلة بعد.', am: 'እስካሁን የተመዘገበ ገቢ የለም።' },
      noOutflowRecorded: { en: 'No expenses or payroll recorded yet.', so: 'Weli kharash ama mushahar lama diiwaangelin.', ar: 'لا توجد مصروفات أو رواتب مسجلة بعد.', am: 'እስካሁን የተመዘገበ ወጪ የለም።' },
      recordFirstTx: { en: 'Record First Transaction', so: 'Diiwaangeli Xogtii Ugu Horeysay', ar: 'تسجيل أول معاملة', am: 'የመጀመሪያውን ግብይት ይመዝግቡ' },
      totalVolume: { en: 'Total Volume', so: 'Wadarta Guud', ar: 'الحجم الكلي', am: 'ጠቅላላ መጠን' },
      lastMonths6: { en: 'Last 6 months', so: '6-dii bilood ee u dambeeyay', ar: 'آخر 6 أشهر', am: 'ያለፉት 6 ወራት' },
      lastMonths12: { en: 'Last 12 months', so: '12-kii bilood ee u dambeeyay', ar: 'آخر 12 شهراً', am: 'ያለፉት 12 ወራት' },
      statusSettled: { en: 'Settled', so: 'La Bixiyay', ar: 'مكتمل', am: 'ተከፍሏል' },
      statusPending: { en: 'Pending', so: 'Sugaya', ar: 'معلق', am: 'በመጠባበቅ ላይ' },
    };
    const item = dict[key];
    if (!item) return key;
    return (item as any)[lang] || item.en;
  };

  const formatAxisCurrency = (val: number) => {
    const symbol = financeSettings.currencySymbol || '$';
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1000000) return `${sign}${symbol}${(abs / 1000000).toFixed(1)}M`;
    if (abs >= 1000) return `${sign}${symbol}${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`;
    return `${sign}${symbol}${abs}`;
  };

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
      setFormData(prev => ({ 
        ...prev, 
        personId: id, 
        relatedName: cleanName, 
        totalAmount: selected.amount, 
        amount: selected.amount, 
        balance: 0, 
        description: `${getCategoryLabel(prev.category || '')} - ${cleanName}` 
      }));
    } else {
      setFormData(prev => ({ ...prev, personId: '', relatedName: '', totalAmount: 0, amount: 0, balance: 0 }));
    }
  };

  const handleGrossAmountChange = (val: number) => { 
    setFormData(prev => ({ ...prev, totalAmount: val, balance: Math.max(0, val - (prev.amount || 0)) })); 
  };
  const handlePaidAmountChange = (val: number) => { 
    setFormData(prev => ({ ...prev, amount: val, balance: Math.max(0, (prev.totalAmount || 0) - val) })); 
  };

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
      body: [[t.description || 'Payment', t.category || 'General', `${financeSettings.currencySymbol}${(t.amount || 0).toLocaleString()}`]],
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

  const handleSaveTransaction = (printReceipt: boolean = false) => {
    if (!formData.description) {
      alert(isRTL ? 'يرجى تقديم وصف للمعاملة أو اختيار الطرف المعني.' : 'Please provide a description or select an entity.');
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
      relatedName: formData.relatedName || (isRTL ? 'جهة عامة' : 'General Entity'),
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
    if (printReceipt) {
      generateProfessionalReceipt(newTx, newTx.id);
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
    if (selectedPerson.type === 'Student') { 
      doc.text("Outstanding Balance:", 135, 68); 
      doc.setTextColor(220, 0, 0); 
      doc.text(`${financeSettings.currencySymbol}${personFinancials.balance.toLocaleString()}`, 190, 68, { align: 'right' }); 
    }
    doc.setTextColor(0);
    autoTable(doc, { 
      startY: 85, 
      head: [['Date', 'Description', 'Category', 'Amount', 'Status']], 
      body: personFinancials.history.map(t => [t.date, t.description, t.category, `${financeSettings.currencySymbol}${t.amount.toLocaleString()}`, t.status || '-']), 
      theme: 'grid', 
      headStyles: { fillColor: primary } 
    });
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
    const nextStart = new Date(closingEndDate);
    nextStart.setDate(nextStart.getDate() + 1);
    const nextEnd = new Date(nextStart);
    nextEnd.setMonth(nextEnd.getMonth() + 1);
    nextEnd.setDate(0);
    
    setClosingStartDate(nextStart.toISOString().split('T')[0]);
    setClosingEndDate(nextEnd.toISOString().split('T')[0]);
    setClosingName(`Monthly Totals - ${nextStart.toLocaleString('default', { month: 'long', year: 'numeric' })}`);
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header Container */}
      <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm relative">
        <div className="overflow-hidden rounded-t-[2rem]">
          <div className="h-1 w-full bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-emerald-500 opacity-90" />
        </div>

        {/* Tier 1: Identity, Net Snapshot & Primary CTA */}
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 dark:border-slate-700/70">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15 flex items-center justify-center shrink-0">
              <Wallet size={26} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  {t('financeManagement')}
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-black tabular-nums bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-600/70">
                  {activeTransactions.length}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('financeSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <div className="flex items-center justify-between sm:justify-start gap-2.5 px-4 h-11 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t('moneyRemaining')}</span>
              <span className={`text-sm font-black ${globalStats.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {formatCurrency(globalStats.net)}
              </span>
            </div>

            <Button
              onClick={() => {
                setFormData(initialFormData);
                setDraftId('REC-' + Math.random().toString(36).substr(2, 6).toUpperCase());
                setIsModalOpen(true);
              }}
              className="h-11 px-6 rounded-xl shadow-lg shadow-[var(--color-primary)]/20 bg-[var(--color-primary)] hover:opacity-95 text-white font-black uppercase text-[11px] tracking-wider transition-all active:scale-95 group shrink-0 flex items-center justify-center gap-2"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform" />
              <span>{t('addNewRecord')}</span>
            </Button>
          </div>
        </div>

        {/* Tier 2: Integrated Finance Tab Navigation */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50/70 dark:bg-slate-900/40 rounded-b-[2rem] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 p-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs w-full lg:w-auto">
            {[
              { id: 'Overview', icon: LayoutDashboard },
              { id: 'Payment List', icon: ListOrdered },
              { id: 'Search by Person', icon: User },
              { id: 'Download Reports', icon: PieChartIcon },
              { id: 'Finish Month', icon: CalendarCheck },
              { id: 'Settings', icon: Settings }
            ].filter(tab => allowedTabs.includes(tab.id as FinanceTab)).map(tab => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveView(tab.id as FinanceTab)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <tab.icon size={14} />
                  <span>{getTabLabel(tab.id as FinanceTab)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Overview Tab */}
      {activeView === 'Overview' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Row 1: 4-Column Executive Financial KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* KPI 1: Total Inflow */}
            <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {t('moneyIn')}
                  </p>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tabular-nums mt-1.5 tracking-tight">
                    {formatCurrency(globalStats.income)}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <ArrowUpRight size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 tabular-nums">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {overviewAnalytics.collectionRate.toFixed(0)}% {ovText('collectionRate')}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{overviewAnalytics.incomeCount} {ovText('entries')}</span>
              </div>
            </div>

            {/* KPI 2: Total Outflow */}
            <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {t('moneyOut')}
                  </p>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tabular-nums mt-1.5 tracking-tight">
                    {formatCurrency(globalStats.expense)}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/60 dark:border-rose-800/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <ArrowDownRight size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 tabular-nums truncate">
                <span>{ovText('opsLabel')}: {formatCurrency(overviewAnalytics.operatingExpense)}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{ovText('payrollLabel')}: {formatCurrency(overviewAnalytics.payrollExpense)}</span>
              </div>
            </div>

            {/* KPI 3: Net Position */}
            <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {t('moneyRemaining')}
                  </p>
                  <h3 className={`text-2xl font-black tabular-nums mt-1.5 tracking-tight ${globalStats.net >= 0 ? 'text-[var(--color-primary)] dark:text-indigo-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {formatCurrency(globalStats.net)}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-50)] dark:bg-indigo-950/50 border border-[var(--color-primary-100)] dark:border-indigo-800/40 text-[var(--color-primary)] dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Scale size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 tabular-nums">
                <span className={`inline-flex items-center gap-1 font-semibold ${globalStats.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {globalStats.net >= 0 ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                  {globalStats.net >= 0 ? ovText('surplusState') : ovText('deficitState')}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{ovText('operatingMargin')}: {overviewAnalytics.operatingMargin.toFixed(1)}%</span>
              </div>
            </div>

            {/* KPI 4: Pending Balances / Receivables */}
            <div className="bg-white dark:bg-slate-800/95 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {ovText('pendingReceivables')}
                  </p>
                  <h3 className={`text-2xl font-black tabular-nums mt-1.5 tracking-tight ${overviewAnalytics.pendingBalance > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white'}`}>
                    {formatCurrency(overviewAnalytics.pendingBalance)}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/60 dark:border-amber-800/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Receipt size={18} />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700/60 tabular-nums">
                {overviewAnalytics.pendingCount > 0 ? (
                  <>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">{overviewAnalytics.pendingCount} {ovText('accountsPending')}</span>
                  </>
                ) : (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{ovText('allSettled')}</span>
                )}
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{activeTransactions.length} {ovText('entries')}</span>
              </div>
            </div>
          </div>

          {/* Row 2: Interactive Cashflow Trend & Revenue Mix */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Primary Chart Panel (8 cols) */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-800/95 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-700/70">
                <div>
                  <div className="flex items-center gap-2">
                    <LineChart size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                    <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                      {t('financialTrend')}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {overviewRange === '12M' ? ovText('lastMonths12') : ovText('lastMonths6')}
                    <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                    <span className="tabular-nums">{activeTransactions.length} {ovText('entries')}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Chart Mode Toggle */}
                  <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-900/70 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                    <button
                      type="button"
                      onClick={() => setOverviewChartMode('cashflow')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        overviewChartMode === 'cashflow'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {ovText('cashflowMode')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOverviewChartMode('net')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        overviewChartMode === 'net'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {ovText('netMode')}
                    </button>
                  </div>

                  {/* Time Range Toggle */}
                  <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-900/70 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                    {(['6M', '12M'] as const).map(range => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setOverviewRange(range)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                          overviewRange === range
                            ? 'bg-[var(--color-primary)] text-white shadow-2xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart Legend */}
              <div className="flex flex-wrap items-center justify-end gap-5 pt-4 pb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {overviewChartMode === 'cashflow' ? (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 shrink-0" />
                      <span>{t('filterIncome')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 shrink-0" />
                      <span>{ovText('outflowFilter')}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500 shrink-0" />
                    <span>{t('moneyRemaining')}</span>
                  </div>
                )}
              </div>

              <div className="h-[300px] w-full pt-2" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  {overviewChartMode === 'cashflow' ? (
                    <BarChart data={chartData} barGap={6}>
                      <RechartsGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.18)" />
                      <RechartsXAxis
                        dataKey="name"
                        stroke="#94a3b8"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fontWeight: 600 }}
                      />
                      <RechartsYAxis
                        stroke="#94a3b8"
                        axisLine={false}
                        tickLine={false}
                        width={58}
                        tickFormatter={formatAxisCurrency}
                        tick={{ fontSize: 11, fontWeight: 600 }}
                      />
                      <RechartsTooltip
                        cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                        content={({ active, payload, label }) => {
                          if (!active || !payload || !payload.length) return null;
                          const row = payload[0]?.payload;
                          return (
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3.5 py-2.5 text-xs space-y-1.5 min-w-[165px]">
                              <p className="font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
                                {label}
                              </p>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">{t('filterIncome')}</span>
                                <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                                  {formatCurrency(row?.income || 0)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-rose-600 dark:text-rose-400 font-medium">{ovText('outflowFilter')}</span>
                                <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                                  {formatCurrency(row?.expense || 0)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-100 dark:border-slate-800">
                                <span className="text-slate-500 dark:text-slate-400 font-semibold">{t('netMetric')}</span>
                                <span className={`font-mono font-bold tabular-nums ${(row?.net || 0) >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                  {formatCurrency(row?.net || 0, (row?.net || 0) < 0 ? '-' : '')}
                                </span>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={26} />
                      <Bar dataKey="expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={26} />
                    </BarChart>
                  ) : (
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorNetOverview" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <RechartsGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.18)" />
                      <RechartsXAxis
                        dataKey="name"
                        stroke="#94a3b8"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fontWeight: 600 }}
                      />
                      <RechartsYAxis
                        stroke="#94a3b8"
                        axisLine={false}
                        tickLine={false}
                        width={58}
                        tickFormatter={formatAxisCurrency}
                        tick={{ fontSize: 11, fontWeight: 600 }}
                      />
                      <RechartsTooltip
                        cursor={{ stroke: '#4f46e5', strokeWidth: 1.5 }}
                        content={({ active, payload, label }) => {
                          if (!active || !payload || !payload.length) return null;
                          const row = payload[0]?.payload;
                          return (
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3.5 py-2.5 text-xs space-y-1.5 min-w-[165px]">
                              <p className="font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1">
                                {label}
                              </p>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400 font-medium">{t('netMetric')}</span>
                                <span className={`font-mono font-bold tabular-nums ${(row?.net || 0) >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                  {formatCurrency(row?.net || 0, (row?.net || 0) < 0 ? '-' : '')}
                                </span>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Area type="monotone" dataKey="net" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorNetOverview)" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>

            {/* Revenue Mix Panel (4 cols) */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-800/95 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700/70">
                <div className="flex items-center gap-2">
                  <PieChartIcon size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                  <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                    {t('incomeByCategory')}
                  </h4>
                </div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                  {incomeCategoryData.length} {ovText('entries')}
                </span>
              </div>

              {incomeCategoryData.length > 0 ? (
                <>
                  <div className="h-[195px] w-full relative my-2" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={incomeCategoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {incomeCategoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || !payload.length) return null;
                            const item = payload[0]?.payload;
                            return (
                              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-2 text-xs">
                                <p className="font-bold text-slate-900 dark:text-white">{item?.name}</p>
                                <p className="font-mono font-bold tabular-nums text-slate-600 dark:text-slate-300 mt-0.5">
                                  {formatCurrency(item?.value || 0)} · {item?.share || 0}%
                                </p>
                              </div>
                            );
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[11px] font-semibold text-slate-400">{ovText('totalVolume')}</span>
                      <span className="text-sm font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {formatCurrency(globalStats.income)}
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-700/60 border-t border-slate-100 dark:border-slate-700/70 pt-2">
                    {incomeCategoryData.slice(0, 5).map((cat, idx) => (
                      <div key={cat.rawKey} className="py-2 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                          />
                          <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                            {cat.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                          <span className="text-slate-400 dark:text-slate-500 font-medium">{cat.share}%</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {formatCurrency(cat.value)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-10 text-center gap-3">
                  <p className="text-sm text-slate-500 dark:text-slate-400">{ovText('noIncomeRecorded')}</p>
                  <Button
                    type="button"
                    onClick={() => {
                      setFormData({ ...initialFormData, type: 'Income' });
                      setDraftId('REC-' + Math.random().toString(36).substr(2, 6).toUpperCase());
                      setIsModalOpen(true);
                    }}
                    className="h-9 px-4 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold whitespace-nowrap"
                  >
                    {ovText('recordFirstTx')}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Outflow & Payment Channels (5 cols) + Recent Ledger Snapshot (7 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Operational Breakdown (5 cols) */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-800/95 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between gap-6">
              {/* Outflow Allocation Section */}
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700/70">
                  <div className="flex items-center gap-2">
                    <BarChart3 size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                    <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                      {ovText('outflowAllocation')}
                    </h4>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    {formatCurrency(overviewAnalytics.totalOutflow)}
                  </span>
                </div>

                {overviewAnalytics.totalOutflow > 0 ? (
                  <div className="mt-4 space-y-4">
                    {/* Dual Proportion Bar: Operations vs Payroll */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          {ovText('opsLabel')} ({Math.round((overviewAnalytics.operatingExpense / overviewAnalytics.totalOutflow) * 100)}%)
                        </span>
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          {ovText('payrollLabel')} ({Math.round((overviewAnalytics.payrollExpense / overviewAnalytics.totalOutflow) * 100)}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-md bg-slate-100 dark:bg-slate-700/70 overflow-hidden flex">
                        <div
                          className="h-full bg-rose-500 transition-all duration-300"
                          style={{ width: `${(overviewAnalytics.operatingExpense / overviewAnalytics.totalOutflow) * 100}%` }}
                        />
                        <div
                          className="h-full bg-indigo-500 transition-all duration-300"
                          style={{ width: `${(overviewAnalytics.payrollExpense / overviewAnalytics.totalOutflow) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Top Outflow Categories */}
                    <div className="space-y-2.5 pt-1">
                      {overviewAnalytics.topOutflowCategories.map(cat => (
                        <div key={cat.rawKey} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{cat.name}</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums shrink-0">
                              {formatCurrency(cat.value)}
                              <span className="text-slate-400 font-sans font-medium mx-1.5">·</span>
                              <span className="text-slate-500 dark:text-slate-400 font-sans font-medium">{cat.share}%</span>
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700/60 overflow-hidden">
                            <div
                              className="h-full bg-slate-400 dark:bg-slate-500 rounded-full"
                              style={{ width: `${Math.max(4, cat.share)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-5">
                    {ovText('noOutflowRecorded')}
                  </p>
                )}
              </div>

              {/* Payment Channels Distribution */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-700/70">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard size={16} className="text-slate-500 dark:text-slate-400 shrink-0" />
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                      {ovText('paymentChannels')}
                    </h5>
                  </div>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {activeTransactions.length} {ovText('entries')}
                  </span>
                </div>

                {overviewAnalytics.paymentMethods.length > 0 ? (
                  <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {overviewAnalytics.paymentMethods.map(pm => {
                      const pct = overviewAnalytics.totalPaymentVolume > 0
                        ? Math.round((pm.total / overviewAnalytics.totalPaymentVolume) * 100)
                        : 0;
                      return (
                        <div key={pm.method} className="py-2 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                              {getPaymentMethodLabel(pm.method)}
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="text-slate-400 tabular-nums shrink-0">{pm.count}</span>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                            <span className="text-slate-400">{pct}%</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">
                              {formatCurrency(pm.total)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">{t('noTransactionsFound')}</p>
                )}
              </div>
            </div>

            {/* Right Recent Transactions Ledger (7 cols) */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col overflow-hidden">
              <div className="p-6 pb-4 border-b border-slate-100 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ListOrdered size={18} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                  <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                    {ovText('recentTransactions')}
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-900/70 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                    {([
                      { id: 'All', label: t('filterAll') },
                      { id: 'Income', label: t('filterIncome') },
                      { id: 'Outflow', label: ovText('outflowFilter') },
                    ] as const).map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setOverviewRecentFilter(f.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                          overviewRecentFilter === f.id
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {allowedTabs.includes('Payment List') && (
                    <button
                      type="button"
                      onClick={() => setActiveView('Payment List')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--color-primary)] dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{ovText('viewFullLedger')}</span>
                      <ChevronRight size={14} className={isRTL ? 'rotate-180' : ''} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-slate-50/80 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-700/70">
                    <tr>
                      <th className={`px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {t('tableEntityPayer')}
                      </th>
                      <th className={`px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {t('tableDate')}
                      </th>
                      <th className={`px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-left' : 'text-right'}`}>
                        {t('tableAmount')}
                      </th>
                      <th className={`px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 ${isRTL ? 'text-left' : 'text-right'}`}>
                        {t('tableAction')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {overviewAnalytics.recentTransactions.map(tx => {
                      const isIncome = tx.type === 'Income';
                      const isPending = (tx.balance || 0) > 0 || tx.status === 'Pending';
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/25 transition-colors">
                          <td className={`px-5 py-3.5 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-[230px]">
                              {tx.relatedName || tx.description}
                            </p>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[260px]">
                              <span className={isIncome ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-rose-600 dark:text-rose-400 font-semibold'}>
                                {getTypeLabel(tx.type)}
                              </span>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                              <span className="truncate">{getCategoryLabel(tx.category)}</span>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                              <span className={isPending ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-slate-400'}>
                                {isPending ? ovText('statusPending') : ovText('statusSettled')}
                              </span>
                            </div>
                          </td>
                          <td className={`px-4 py-3.5 whitespace-nowrap ${isRTL ? 'text-right' : 'text-left'}`}>
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">{tx.date}</p>
                            <p className="text-[11px] font-mono text-slate-400 tabular-nums" dir="ltr">{tx.id.substring(0, 10)}</p>
                          </td>
                          <td className={`px-4 py-3.5 whitespace-nowrap text-sm font-bold tabular-nums ${isRTL ? 'text-left' : 'text-right'} ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {formatCurrency(tx.amount, isIncome ? '+' : '-')}
                          </td>
                          <td className={`px-5 py-3.5 whitespace-nowrap ${isRTL ? 'text-left' : 'text-right'}`}>
                            <button
                              type="button"
                              onClick={() => generateTransactionReceipt(tx)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[var(--color-primary)] dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors"
                              title={t('printStatement')}
                              aria-label={t('printStatement')}
                            >
                              <Printer size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {overviewAnalytics.recentTransactions.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <p className="text-sm text-slate-500 dark:text-slate-400">{t('noTransactionsFound')}</p>
                            <Button
                              type="button"
                              onClick={() => {
                                setFormData(initialFormData);
                                setDraftId('REC-' + Math.random().toString(36).substr(2, 6).toUpperCase());
                                setIsModalOpen(true);
                              }}
                              className="h-9 px-4 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold whitespace-nowrap"
                            >
                              {ovText('recordFirstTx')}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment List Tab */}
      {activeView === 'Payment List' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-500">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shadow-inner shrink-0">
                <ListOrdered size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('transactionRegistry')}</h3>
                <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{t('completeFinancialHistory')}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto">
              <div className="relative group w-full sm:w-72">
                <Search className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors`} size={16} />
                <input 
                  type="text" 
                  placeholder={t('searchTransactionsPlaceholder')} 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full ${isRTL ? 'pr-11 pl-4' : 'pl-11 pr-4'} py-3 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border border-gray-200 dark:border-slate-700 text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all`}
                />
              </div>
              <div className="flex items-center bg-gray-50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-800">
                <button onClick={() => setActiveCategoryFilter('All')} className={`px-4 py-2 rounded-xl text-xs font-black tracking-wide transition-all ${activeCategoryFilter === 'All' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                  {t('filterAll')}
                </button>
                <button onClick={() => setActiveCategoryFilter('Income')} className={`px-4 py-2 rounded-xl text-xs font-black tracking-wide transition-all ${activeCategoryFilter === 'Income' ? 'bg-white dark:bg-slate-800 text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                  {t('filterIncome')}
                </button>
                <button onClick={() => setActiveCategoryFilter('Expense')} className={`px-4 py-2 rounded-xl text-xs font-black tracking-wide transition-all ${activeCategoryFilter === 'Expense' ? 'bg-white dark:bg-slate-800 text-rose-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                  {t('filterExpense')}
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-700">
                  <tr>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableIdDate')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableClientType')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableDescription')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('tableAmount')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('tableAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                  {filteredLedger
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map(tItem => (
                    <tr key={tItem.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/30 transition-colors group">
                      <td className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <div className="font-mono text-xs font-bold text-gray-900 dark:text-white" dir="ltr">{tItem.id.substring(0, 8)}</div>
                        <div className="text-[10px] font-bold text-gray-400 mt-0.5">{tItem.date}</div>
                      </td>
                      <td className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <div className="text-sm font-bold text-gray-900 dark:text-white">{tItem.relatedName || (isRTL ? 'جهة عامة' : 'External Entity')}</div>
                        <div className="mt-1 flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${tItem.type === 'Income' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'}`}>
                            {getTypeLabel(tItem.type)}
                          </span>
                          <span className="text-[10px] font-bold text-gray-400">{getCategoryLabel(tItem.category)}</span>
                        </div>
                      </td>
                      <td className={`px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400 max-w-xs truncate ${isRTL ? 'text-right' : 'text-left'}`}>
                        {tItem.description}
                      </td>
                      <td className={`px-6 py-4 text-sm font-black tabular-nums ${isRTL ? 'text-left' : 'text-right'} ${tItem.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {formatCurrency(tItem.amount, tItem.type === 'Income' ? '+' : '-')}
                      </td>
                      <td className={`px-6 py-4 ${isRTL ? 'text-left' : 'text-right'}`}>
                        <div className={`flex items-center ${isRTL ? 'justify-start' : 'justify-end'} gap-1.5`}>
                          <button
                            type="button"
                            onClick={() => setViewingTransaction(tItem)}
                            className="p-2 bg-slate-100 dark:bg-slate-700/70 text-slate-600 dark:text-slate-200 hover:bg-[var(--color-primary-50)] hover:text-[var(--color-primary)] dark:hover:bg-indigo-900/40 dark:hover:text-indigo-300 rounded-xl transition-colors"
                            title={theme?.language === 'so' ? 'Eeg Faahfaahinta' : isRTL ? 'عرض التفاصيل' : 'View Details'}
                            aria-label={theme?.language === 'so' ? 'Eeg Faahfaahinta' : isRTL ? 'عرض التفاصيل' : 'View Details'}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => generateTransactionReceipt(tItem)}
                            className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-xl transition-colors"
                            title="Print Receipt"
                            aria-label="Print Receipt"
                          >
                            <Printer size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => { if(window.confirm(t('deleteTransactionConfirm'))) deleteTransaction(tItem.id); }}
                            className="p-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-xl transition-colors"
                            title="Delete Record"
                            aria-label="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredLedger.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-gray-400 italic font-medium">
                        {t('noTransactionsFound')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Search by Person Tab */}
      {activeView === 'Search by Person' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden transition-all duration-300">
            <div className="relative w-full max-w-2xl group z-10">
              <Search className={`absolute ${isRTL ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors`} size={24} />
              <input 
                type="text" 
                placeholder={t('searchPersonPlaceholder')} 
                className={`w-full ${isRTL ? 'pr-16 pl-6' : 'pl-16 pr-6'} py-5 rounded-full border-2 border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-base font-bold shadow-inner focus:ring-8 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all`}
                value={personSearchQuery}
                onChange={e => { setPersonSearchQuery(e.target.value); if (!e.target.value) setSelectedPerson(null); }}
              />
              {/* Results Dropdown */}
              {personSearchQuery && !selectedPerson && (
                <div className={`absolute top-full ${isRTL ? 'right-6 left-6' : 'left-6 right-6'} mt-2 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 max-h-[300px] overflow-y-auto z-50 p-2 animate-in fade-in zoom-in-95 custom-scrollbar`}>
                  {filteredPeople.length > 0 ? filteredPeople.map(p => (
                    <button 
                      key={p.id} 
                      onClick={() => { setSelectedPerson(p); setPersonSearchQuery(''); }} 
                      className="w-full p-4 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-2xl flex items-center gap-4 transition-colors group text-start"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${p.type === 'Student' ? 'bg-indigo-100 text-indigo-600' : 'bg-amber-100 text-amber-600'}`}>
                        {p.name[0]}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 dark:text-white text-sm">{p.name}</p>
                        <p className="text-[10px] text-gray-500 uppercase font-black tracking-wider">{p.type === 'Student' ? (isRTL ? 'طالب' : 'Student') : (isRTL ? 'موظف' : 'Staff')} • {p.subtext}</p>
                      </div>
                      <ArrowRight size={16} className={`text-gray-300 group-hover:text-indigo-500 transition-colors ${isRTL ? 'mr-auto rotate-180' : 'ml-auto'}`} />
                    </button>
                  )) : (
                    <div className="p-8 text-center text-gray-400 font-bold text-sm italic">
                      {t('noMatchingRecordsRegistry')}
                    </div>
                  )}
                </div>
              )}
            </div>
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
              {t('systemRegistryCount').replace('{n}', allPeople.length.toString())}
            </p>
            <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-8 opacity-5 pointer-events-none`}>
              <User size={200} />
            </div>
          </div>

          {/* Selected Person Dashboard */}
          {selectedPerson && personFinancials && (
            <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-500">
              <div className="bg-indigo-600 dark:bg-slate-800 rounded-[3rem] p-10 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
                <div className="flex items-center gap-6 relative z-10">
                  <div className="w-24 h-24 rounded-[2rem] bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-black shadow-inner shrink-0">
                    {selectedPerson.name[0]}
                  </div>
                  <div>
                    <div className="flex gap-3 mb-2 flex-wrap">
                      <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-sm border border-white/10">
                        {t('profileBadge').replace('{type}', selectedPerson.type === 'Student' ? (isRTL ? 'الطالب' : 'Student') : (isRTL ? 'الموظف' : 'Staff'))}
                      </span>
                      <span className="px-3 py-1 bg-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-sm border border-emerald-400/30 text-emerald-100">
                        {t('activeStatus')}
                      </span>
                    </div>
                    <h2 className="text-3xl font-black tracking-tight leading-none mb-1">{selectedPerson.name}</h2>
                    <p className="text-indigo-100 font-bold opacity-80 text-sm">{selectedPerson.subtext}</p>
                  </div>
                </div>
                
                <div className="flex gap-4 relative z-10 flex-wrap">
                  <Button onClick={generatePersonStatement} style={{ color: '#000000' }} className="bg-white text-black hover:bg-indigo-50 h-14 px-7 rounded-2xl font-black uppercase text-xs tracking-wider shadow-lg border-none flex items-center gap-2">
                    <Printer size={18} />
                    <span>{t('printStatement')}</span>
                  </Button>
                  <Button 
                    onClick={() => { 
                      handleModalEntityChange(selectedPerson.id); 
                      setIsModalOpen(true); 
                    }} 
                    className="bg-indigo-500 hover:bg-indigo-400 text-white h-14 px-7 rounded-2xl font-black uppercase text-xs tracking-wider shadow-lg border border-indigo-400 flex items-center gap-2"
                  >
                    <Plus size={18} />
                    <span>{t('newTransaction')}</span>
                  </Button>
                </div>
                <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-8 opacity-10 rotate-12 pointer-events-none`}>
                  <Wallet size={300} />
                </div>
              </div>

              {/* Financial Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {selectedPerson.type === 'Student' && (
                  <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center text-center gap-2">
                    <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{t('totalInvoiced')}</p>
                    <p className="text-2xl font-black text-gray-900 dark:text-white tabular-nums">
                      {formatCurrency(personFinancials.totalBilled)}
                    </p>
                  </div>
                )}
                <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center text-center gap-2">
                  <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{t('totalPaid')}</p>
                  <p className="text-2xl font-black text-emerald-600 tabular-nums">
                    {formatCurrency(personFinancials.totalPaid)}
                  </p>
                </div>
                {selectedPerson.type === 'Student' && (
                  <div className={`bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border shadow-sm flex flex-col items-center text-center gap-2 ${personFinancials.balance > 0 ? 'border-rose-100 bg-rose-50/10' : 'border-emerald-100 bg-emerald-50/10'}`}>
                    <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{t('outstandingBalance')}</p>
                    <p className={`text-3xl font-black tabular-nums ${personFinancials.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {formatCurrency(personFinancials.balance)}
                    </p>
                  </div>
                )}
              </div>

              {/* Transaction Ledger Table */}
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b dark:border-slate-700 flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <HistoryIcon size={16} /> 
                    <span>{t('financialLedger')}</span>
                  </h4>
                  <span className="text-[11px] font-bold bg-gray-100 dark:bg-slate-700 px-3 py-1 rounded-full text-gray-500">
                    {t('recordsCountBadge').replace('{n}', (personFinancials.history?.length || 0).toString())}
                  </span>
                </div>
                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                  <table className="w-full border-collapse">
                    <thead className="bg-gray-50 dark:bg-slate-900/50 sticky top-0 z-10 border-b dark:border-slate-700">
                      <tr>
                        <th className={`px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableDate')}</th>
                        <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableCategory')}</th>
                        <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableDescription')}</th>
                        <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('tableAmount')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                      {personFinancials.history?.map(tItem => (
                        <tr key={tItem.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className={`px-8 py-4 text-xs font-mono font-bold text-gray-500 ${isRTL ? 'text-right' : 'text-left'}`}>{tItem.date}</td>
                          <td className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <span className="px-2 py-1 rounded text-[9px] font-black uppercase bg-gray-100 dark:bg-slate-700 text-gray-500 border border-gray-200 dark:border-slate-600">
                              {getCategoryLabel(tItem.category)}
                            </span>
                          </td>
                          <td className={`px-6 py-4 text-xs font-medium text-gray-500 truncate max-w-[200px] ${isRTL ? 'text-right' : 'text-left'}`}>{tItem.description}</td>
                          <td className={`px-6 py-4 text-xs font-black tabular-nums ${isRTL ? 'text-left' : 'text-right'} ${tItem.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {formatCurrency(tItem.amount, tItem.type === 'Income' ? '+' : '-')}
                          </td>
                        </tr>
                      ))}
                      {(!personFinancials.history || personFinancials.history.length === 0) && (
                        <tr><td colSpan={4} className="py-12 text-center opacity-30 italic">{t('noHistoryFound')}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Download Reports Tab */}
      {activeView === 'Download Reports' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-8 border-b dark:border-slate-700 pb-8">
              <div className="flex items-center gap-5">
                <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20 shrink-0">
                  <BarChart4 size={32} />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{t('financialIntelligenceCenter')}</h2>
                  <p className="text-sm text-gray-500 font-medium italic mt-0.5">{t('financialIntelligenceSubtitle')}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <Button onClick={exportReportPDF} className="h-12 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-wider shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2">
                  <FileBadge size={18} />
                  <span>{t('exportBoardPdf')}</span>
                </Button>
                <Button onClick={exportReportCSV} variant="secondary" className="h-12 px-6 rounded-2xl font-black uppercase text-xs tracking-wider border border-indigo-100 hover:bg-indigo-50 text-indigo-600 transition-all flex items-center gap-2">
                  <FileText size={18} />
                  <span>{t('exportDataCsv')}</span>
                </Button>
              </div>
            </div>

            {/* Filter Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 p-6 bg-gray-50 dark:bg-slate-900/50 rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-inner">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 block">{t('reportScope')}</label>
                <Select 
                  value={reportTimeframe} 
                  onChange={e => setReportTimeframe(e.target.value)} 
                  options={timeframeOptions} 
                  className="mb-0 h-[52px] bg-white dark:bg-slate-800 font-bold" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 block">{t('dataSector')}</label>
                <Select 
                  value={reportType} 
                  onChange={e => setReportType(e.target.value as ReportType)} 
                  options={reportSectorOptions} 
                  className="mb-0 h-[52px] bg-white dark:bg-slate-800 font-bold" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 block">{t('startDateLabel')}</label>
                <input 
                  type="date" 
                  className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none" 
                  value={reportStartDate} 
                  onChange={e => { setReportStartDate(e.target.value); setReportTimeframe('Custom'); }} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2 block">{t('endDateLabel')}</label>
                <input 
                  type="date" 
                  className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 outline-none" 
                  value={reportEndDate} 
                  onChange={e => { setReportEndDate(e.target.value); setReportTimeframe('Custom'); }} 
                />
              </div>
            </div>
          </div>

          {/* Visualization & Summary Block */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-gradient-to-br from-indigo-900 to-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div className="relative z-10 space-y-6">
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight mb-1">{t('executiveSummary')}</h3>
                  <p className="text-xs text-indigo-200 font-mono font-medium opacity-80" dir="ltr">{reportStartDate} — {reportEndDate}</p>
                </div>
                
                <div className="space-y-4">
                  <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">{t('totalRevenue')}</p>
                    <p className="text-2xl font-black text-emerald-400 tabular-nums">
                      {formatCurrency(reportData.totalMoneyIn)}
                    </p>
                  </div>
                  <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">{t('totalExpenditure')}</p>
                    <p className="text-2xl font-black text-rose-400 tabular-nums">
                      {formatCurrency(reportData.totalMoneyOut)}
                    </p>
                  </div>
                  <div className={`p-4 rounded-2xl backdrop-blur-md border border-white/10 ${reportData.net >= 0 ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-rose-500/20 border-rose-500/30'}`}>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">{t('netPosition')}</p>
                    <p className="text-3xl font-black tabular-nums">
                      {formatCurrency(reportData.net)}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs font-medium leading-relaxed opacity-90">
                    {reportData.net >= 0 ? t('surplusRecommendation') : t('deficitRecommendation')}
                  </p>
                </div>
              </div>
              <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-8 opacity-5 pointer-events-none`}>
                <Target size={200} />
              </div>
            </div>

            {/* Dynamic Chart */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                  <LineChart size={16} className="text-indigo-500"/> 
                  <span>{t('trendAnalysis')}</span>
                </h4>
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">
                  {t('dataPointsBadge').replace('{n}', reportData.chartData.length.toString())}
                </span>
              </div>
              <div className="flex-1 min-h-0" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.chartData}>
                    <RechartsGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <RechartsXAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                    <RechartsYAxis stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                    <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} />
                    <RechartsLegend iconType="circle" />
                    <Bar name={t('filterIncome')} dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                    <Bar name={t('filterExpense')} dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Preview Table */}
          <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <FileText size={16} /> 
                <span>{t('reportLedgerPreview')}</span>
              </h4>
              <span className="text-[11px] font-bold text-gray-500">
                {t('recordsFoundBadge').replace('{n}', reportData.items.length.toString())}
              </span>
            </div>
            <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
              <table className="w-full border-collapse">
                <thead className="bg-white dark:bg-slate-800 sticky top-0 z-10 border-b dark:border-slate-700">
                  <tr>
                    <th className={`px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableDate')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableEntityPayer')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableCategory')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>{t('tableDescription')}</th>
                    <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${isRTL ? 'text-left' : 'text-right'}`}>{t('tableAmount')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                  {reportData.items.map(tItem => (
                    <tr key={tItem.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className={`px-8 py-4 text-xs font-mono font-bold text-gray-500 ${isRTL ? 'text-right' : 'text-left'}`}>{tItem.date}</td>
                      <td className={`px-6 py-4 text-xs font-bold text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>{tItem.relatedName || (isRTL ? 'جهة عامة' : 'External')}</td>
                      <td className={`px-6 py-4 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <span className="px-2 py-1 rounded text-[9px] font-black uppercase bg-gray-100 dark:bg-slate-700 text-gray-500 border border-gray-200 dark:border-slate-600">
                          {getCategoryLabel(tItem.category)}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-xs font-medium text-gray-500 truncate max-w-[200px] ${isRTL ? 'text-right' : 'text-left'}`}>{tItem.description}</td>
                      <td className={`px-6 py-4 text-xs font-black tabular-nums ${isRTL ? 'text-left' : 'text-right'} ${tItem.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {formatCurrency(tItem.amount, tItem.type === 'Income' ? '+' : '-')}
                      </td>
                    </tr>
                  ))}
                  {reportData.items.length === 0 && (
                    <tr><td colSpan={5} className="py-20 text-center opacity-30 italic">{t('noTransactionsPeriod')}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Finish Month Tab */}
      {activeView === 'Finish Month' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20 shrink-0">
                <CalendarCheck size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{t('periodClosureProtocol')}</h2>
                <p className="text-sm text-gray-500 font-medium italic mt-0.5">{t('periodClosureSubtitle')}</p>
              </div>
            </div>
            <div className="px-6 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl font-black text-xs uppercase tracking-widest border border-indigo-100">
              {t('systemCycleActive')}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Closing Action Panel */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm space-y-8">
              <div className="flex items-center gap-3 border-b dark:border-slate-700 pb-4">
                <div className="p-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 rounded-xl"><Lock size={18} /></div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white">{t('closeAndArchivePeriod')}</h3>
              </div>

              <div className="space-y-5">
                <Input label={t('periodDesignation')} placeholder="e.g. Fiscal Month - October 2024" value={closingName} onChange={e => setClosingName(e.target.value)} />
                <div className="grid grid-cols-2 gap-5">
                  <Input label={t('cycleStart')} type="date" value={closingStartDate} onChange={e => setClosingStartDate(e.target.value)} />
                  <Input label={t('cycleEnd')} type="date" value={closingEndDate} onChange={e => setClosingEndDate(e.target.value)} />
                </div>
              </div>

              {/* Real-time Preview Stats */}
              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 space-y-4">
                <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Eye size={14}/> 
                  <span>{t('preliminaryAuditPreview')}</span>
                </h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest block mb-1">{t('inflowMetric')}</span>
                    <span className="text-sm font-black text-gray-900 dark:text-white tabular-nums">{formatCurrency(closingStats.income)}</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                    <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest block mb-1">{t('outflowMetric')}</span>
                    <span className="text-sm font-black text-gray-900 dark:text-white tabular-nums">{formatCurrency(closingStats.expense)}</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-indigo-100 dark:border-slate-700">
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block mb-1">{t('netMetric')}</span>
                    <span className="text-sm font-black text-gray-900 dark:text-white tabular-nums">{formatCurrency(closingStats.net)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-gray-400">
                  <FileText size={12} />
                  <span>{t('transactionsPendingArchive').replace('{n}', closingStats.count.toString())}</span>
                </div>
              </div>

              <div className="pt-4">
                <Button 
                  onClick={() => setIsClosingModalOpen(true)} 
                  disabled={closingStats.count === 0} 
                  className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-wider shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <Lock size={18} />
                  <span>{t('sealAndArchivePeriod')}</span>
                </Button>
                <p className="text-[10px] text-gray-400 text-center mt-3 font-medium">{t('immutableSnapshotNote')}</p>
              </div>
            </div>

            {/* Historical Archives */}
            <div className="space-y-6">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest px-4 flex items-center gap-2">
                <FolderLock size={16} className="text-indigo-500" />
                <span>{t('archivalVault')}</span>
              </h3>
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden min-h-[400px]">
                <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
                  {accountingPeriods.length > 0 ? (
                    <div className="divide-y divide-gray-50 dark:divide-slate-800">
                      {accountingPeriods.map(period => (
                        <div key={period.id} className="p-6 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors group">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="text-sm font-black text-gray-900 dark:text-white">{period.name}</h4>
                              <p className="text-[10px] font-mono font-bold text-gray-400 uppercase mt-0.5" dir="ltr">{period.startDate} — {period.endDate}</p>
                            </div>
                            <div className={`px-3 py-1 rounded-lg border text-xs font-black ${period.netBalance >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                              {formatCurrency(period.netBalance)}
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                              <UserCircle size={12} />
                              <span>{t('closedByLabel').replace('{name}', period.closedBy)}</span>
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
                      <p className="text-sm font-black text-gray-400 uppercase tracking-widest">{t('vaultEmpty')}</p>
                    </div>
                  )}
                </div>
              </div>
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
              <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('financeConfigurations')}</h3>
              <p className="text-xs font-bold text-gray-400 mt-1">{t('financeConfigurationsSubtitle')}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm">
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-8 flex items-center gap-3">
              <Building size={18} />
              <span>{t('globalBillingInfo')}</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">{t('schoolBusinessName')}</label>
                <Input value={localSettings.schoolName} onChange={(e) => setLocalSettings({...localSettings, schoolName: e.target.value})} placeholder="E.g. Edubahsane University" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">{t('currencySymbolLabel')}</label>
                <Input value={localSettings.currencySymbol} onChange={(e) => setLocalSettings({...localSettings, currencySymbol: e.target.value})} placeholder="$" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">{t('currencyCodeLabel')}</label>
                <Input value={localSettings.currencyCode} onChange={(e) => setLocalSettings({...localSettings, currencyCode: e.target.value})} placeholder="USD" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">{t('contactPhoneReceipts')}</label>
                <Input value={localSettings.contactPhone} onChange={(e) => setLocalSettings({...localSettings, contactPhone: e.target.value})} placeholder="+1 234 567 890" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">{t('taxNameLabel')}</label>
                <Input value={localSettings.taxName} onChange={(e) => setLocalSettings({...localSettings, taxName: e.target.value})} placeholder="VAT / GST" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">{t('taxRateLabel')}</label>
                <Input type="number" value={localSettings.taxRate} onChange={(e) => setLocalSettings({...localSettings, taxRate: parseFloat(e.target.value) || 0})} placeholder="0" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
              </div>
            </div>
            <div className="space-y-2 mt-8">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block px-2">{t('receiptFooterText')}</label>
              <Input value={localSettings.receiptFooter} onChange={(e) => setLocalSettings({...localSettings, receiptFooter: e.target.value})} placeholder="Thank you for your payment" className="h-14 rounded-2xl bg-gray-50 dark:bg-slate-900 border-gray-100 dark:border-slate-700" />
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <Button 
              onClick={() => setLocalSettings(financeSettings)} 
              className="h-14 px-8 rounded-2xl bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 font-black uppercase text-xs tracking-wider border-none transition-colors"
            >
              {t('discardChanges')}
            </Button>
            <Button 
              onClick={() => updateFinanceSettings(localSettings)} 
              className="h-14 px-10 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 font-black uppercase text-xs tracking-wider shadow-xl shadow-indigo-500/20 border-none"
            >
              {t('saveConfigurations')}
            </Button>
          </div>
        </div>
      )}

      {/* Add New Record Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={t('addNewFinancialRecord')}
      >
        <div className="space-y-6 pt-2" dir={isRTL ? 'rtl' : 'ltr'}>
          {/* Transaction Type selection */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400 block">{t('transactionTypeLabel')}</label>
            <div className="grid grid-cols-3 gap-3">
              {(['Income', 'Expense', 'Payroll'] as const).map(typeKey => (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: typeKey }))}
                  className={`py-3 px-4 rounded-2xl font-bold text-xs transition-all border ${
                    formData.type === typeKey
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                      : 'bg-gray-50 dark:bg-slate-900/60 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700 hover:bg-gray-100'
                  }`}
                >
                  {getTypeLabel(typeKey)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category selection */}
            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 block">{t('categoryLabel')}</label>
              <select
                value={formData.category}
                onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {CATEGORY_MAP[formData.type as keyof typeof CATEGORY_MAP]?.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {getCategoryLabel(cat.value)}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 block">{t('tableDate')}</label>
              <input 
                type="date" 
                value={formData.date} 
                onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Associated Person / Entity */}
          <div className="space-y-1">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400 block">{t('clientOrEntityLabel')}</label>
            {modalEntityOptions.length > 0 ? (
              <select
                value={formData.personId}
                onChange={e => handleModalEntityChange(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="">{t('selectStudentOrStaffPrompt')}</option>
                {modalEntityOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            ) : (
              <Input 
                value={formData.relatedName} 
                onChange={e => setFormData(prev => ({ ...prev, relatedName: e.target.value }))} 
                placeholder={t('externalEntityPlaceholder')} 
              />
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400 block">{t('tableDescription')}</label>
            <Input 
              value={formData.description} 
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))} 
              placeholder="e.g. Tuition fee semester 1 / Office repair"
            />
          </div>

          {/* Financial Amounts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-slate-900/40 rounded-2xl border border-gray-100 dark:border-slate-800">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">{t('totalBillAmountLabel')}</label>
              <input 
                type="number"
                min="0"
                value={formData.totalAmount || ''}
                onChange={e => handleGrossAmountChange(parseFloat(e.target.value) || 0)}
                className="w-full h-11 px-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-black tabular-nums focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="0"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 block">{t('amountPaidNowLabel')}</label>
              <input 
                type="number"
                min="0"
                value={formData.amount || ''}
                onChange={e => handlePaidAmountChange(parseFloat(e.target.value) || 0)}
                className="w-full h-11 px-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-black tabular-nums focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="0"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">{t('remainingBalanceLabel')}</label>
              <div className="h-11 px-3 rounded-xl bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex items-center font-black text-sm text-rose-600 tabular-nums">
                {formatCurrency(formData.balance || 0)}
              </div>
            </div>
          </div>

          {/* Payment Method & Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 block">{t('paymentMethodLabel')}</label>
              <select
                value={formData.paymentMethod}
                onChange={e => setFormData(prev => ({ ...prev, paymentMethod: e.target.value as any }))}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="Cash">{t('methodCash')}</option>
                <option value="Bank Transfer">{t('methodBankTransfer')}</option>
                <option value="Mobile Money">{t('methodMobileMoney')}</option>
                <option value="Check">{t('methodCheque')}</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 block">{t('paymentReferenceLabel')}</label>
              <Input 
                value={formData.reference || draftId} 
                onChange={e => setFormData(prev => ({ ...prev, reference: e.target.value }))}
                placeholder="REC-001"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-end items-stretch sm:items-center gap-3 pt-4 border-t dark:border-slate-700">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => setIsModalOpen(false)}
              className="h-12 px-6 rounded-xl font-bold"
            >
              {t('cancelBtn')}
            </Button>
            <Button 
              type="button" 
              onClick={() => handleSaveTransaction(true)}
              className="h-12 px-6 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 font-black flex items-center justify-center gap-2"
            >
              <Printer size={16} />
              <span>{t('recordAndGenerateReceiptBtn')}</span>
            </Button>
            <Button 
              type="button" 
              onClick={() => handleSaveTransaction(false)}
              className="h-12 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-lg shadow-indigo-600/20"
            >
              {t('recordTransactionBtn')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Period Closure Modal */}
      <Modal
        isOpen={isClosingModalOpen}
        onClose={() => setIsClosingModalOpen(false)}
        title={t('confirmClosePeriodTitle')}
      >
        <div className="space-y-6 pt-2" dir={isRTL ? 'rtl' : 'ltr'}>
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-4">
            <AlertCircle size={24} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed font-medium">
              {t('confirmClosePeriodDesc')}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-slate-900/60 p-6 rounded-2xl border border-gray-100 dark:border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold text-gray-500">{t('periodDesignation')}:</span>
              <span className="font-black text-gray-900 dark:text-white">{closingName}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold text-gray-500">{t('cycleStart')} — {t('cycleEnd')}:</span>
              <span className="font-mono font-bold text-gray-700 dark:text-gray-300" dir="ltr">{closingStartDate} → {closingEndDate}</span>
            </div>
            <div className="flex justify-between items-center text-sm border-t border-gray-200 dark:border-slate-700 pt-2">
              <span className="font-bold text-emerald-600">{t('inflowMetric')}:</span>
              <span className="font-black text-emerald-600 tabular-nums">{formatCurrency(closingStats.income)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold text-rose-600">{t('outflowMetric')}:</span>
              <span className="font-black text-rose-600 tabular-nums">{formatCurrency(closingStats.expense)}</span>
            </div>
            <div className="flex justify-between items-center text-base border-t border-gray-200 dark:border-slate-700 pt-2 font-black">
              <span className="text-indigo-600">{t('netMetric')}:</span>
              <span className="tabular-nums">{formatCurrency(closingStats.net)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsClosingModalOpen(false)}
              className="h-12 px-6 rounded-xl font-bold"
            >
              {t('cancelBtn')}
            </Button>
            <Button
              type="button"
              onClick={handleConfirmClose}
              className="h-12 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-lg shadow-indigo-600/20 flex items-center gap-2"
            >
              <Lock size={16} />
              <span>{t('confirmCloseBtn')}</span>
            </Button>
          </div>
        </div>
      </Modal>

      {/* Transaction / Payment Inspection Modal */}
      <Modal
        isOpen={!!viewingTransaction}
        onClose={() => setViewingTransaction(null)}
        title={
          theme?.language === 'so'
            ? 'Faahfaahinta Lacag-bixinta & Dhaqdhaqaaqa'
            : isRTL
              ? 'تفاصيل المعاملة المالية'
              : theme?.language === 'am'
                ? 'የክፍያ እና የግብይት ዝርዝር'
                : 'Transaction & Payment Details'
        }
        size="xl"
      >
        {viewingTransaction && (() => {
          const tx = viewingTransaction;
          const isIncome = tx.type === 'Income';
          const grossTotal = tx.totalAmount && tx.totalAmount > 0 ? tx.totalAmount : tx.amount;
          const balanceDue = Math.max(0, tx.balance ?? Math.max(0, grossTotal - tx.amount));
          const isPending = balanceDue > 0 || tx.status === 'Pending';
          const matchedPerson = allPeople.find(
            p =>
              (tx.personId && p.id === tx.personId) ||
              (tx.relatedName && p.name.toLowerCase() === tx.relatedName.toLowerCase())
          );

          const lbl = (en: string, so: string, ar: string, am: string) => {
            if (theme?.language === 'so') return so;
            if (isRTL) return ar;
            if (theme?.language === 'am') return am;
            return en;
          };

          return (
            <div className="space-y-5 pt-1" dir={isRTL ? 'rtl' : 'ltr'}>
              {/* Top Summary Banner */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                    isIncome
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/50 text-rose-600 dark:text-rose-400'
                  }`}>
                    {isIncome ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums" dir="ltr">
                        {tx.id}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                      <span className={`font-semibold ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {getTypeLabel(tx.type)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                      <span>{getCategoryLabel(tx.category)}</span>
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-1 truncate">
                      {tx.relatedName || lbl('External Entity', 'Qof / Hay’ad Dibadda ah', 'جهة عامة', 'ውጫዊ አካል')}
                    </h4>
                  </div>
                </div>

                <div className="text-start sm:text-end shrink-0">
                  <p className="text-[11px] font-semibold text-slate-400">
                    {lbl('Paid Amount', 'Lacagta La Bixiyay', 'المبلغ المدفوع', 'የተከፈለ መጠን')}
                  </p>
                  <p className={`text-2xl font-black tabular-nums mt-0.5 ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {formatCurrency(tx.amount, isIncome ? '+' : '-')}
                  </p>
                </div>
              </div>

              {/* Financial Breakdown Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {lbl('Gross / Billed', 'Wadarta Guud', 'إجمالي الفاتورة', 'ጠቅላላ ክፍያ')}
                  </p>
                  <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1">
                    {formatCurrency(grossTotal)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {lbl('Amount Paid', 'Lacagta La Helay', 'المبلغ المستلم', 'የተከፈለ')}
                  </p>
                  <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                    {formatCurrency(tx.amount)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {lbl('Remaining Balance', 'Haraaga Dhiman', 'الرصيد المتبقي', 'ቀሪ ሂሳብ')}
                  </p>
                  <p className={`text-lg font-black tabular-nums mt-1 ${balanceDue > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white'}`}>
                    {formatCurrency(balanceDue)}
                  </p>
                </div>
              </div>

              {/* Payment Metadata Details */}
              <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 divide-y divide-slate-100 dark:divide-slate-700/70 bg-white dark:bg-slate-800/60">
                <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{t('tableDate')}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums" dir="ltr">{tx.date}</span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{t('paymentMethodLabel')}</span>
                  <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <CreditCard size={14} className="text-slate-400" />
                    {getPaymentMethodLabel(tx.paymentMethod || 'Cash')}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{t('paymentReferenceLabel')}</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums" dir="ltr">
                    {tx.reference || tx.id}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{t('colStatus') || lbl('Status', 'Xaaladda', 'الحالة', 'ሁኔታ')}</span>
                  <span className={`inline-flex items-center gap-1.5 font-semibold ${isPending ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {isPending ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
                    {isPending ? ovText('statusPending') : ovText('statusSettled')}
                  </span>
                </div>
                <div className="px-4 py-3 space-y-1.5 text-sm">
                  <p className="text-slate-500 dark:text-slate-400 font-medium">{t('tableDescription')}</p>
                  <p className="text-slate-900 dark:text-white font-medium leading-relaxed">
                    {tx.description || '-'}
                  </p>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-700/70">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t('deleteTransactionConfirm'))) {
                        deleteTransaction(tx.id);
                        setViewingTransaction(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Trash2 size={15} />
                    <span>{lbl('Delete', 'Tirtir', 'حذف', 'ሰርዝ')}</span>
                  </button>
                  {matchedPerson && allowedTabs.includes('Search by Person') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPerson(matchedPerson);
                        setViewingTransaction(null);
                        setActiveView('Search by Person');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-[var(--color-primary)] dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors whitespace-nowrap shrink-0"
                    >
                      <User size={15} />
                      <span>{lbl('Person Ledger', 'Diiwaanka Qofka', 'كشف حساب الشخص', 'የግለሰብ መዝገብ')}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setViewingTransaction(null)}
                    className="h-10 px-5 rounded-xl text-xs font-bold whitespace-nowrap"
                  >
                    {lbl('Close', 'Xir', 'إغلاق', 'ዝጋ')}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => generateTransactionReceipt(tx)}
                    className="h-10 px-5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold flex items-center gap-2 whitespace-nowrap"
                  >
                    <Printer size={15} />
                    <span>{lbl('Print Receipt', 'Daabac Rasiidka', 'طباعة الإيصال', 'ደረሰኝ አትም')}</span>
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};
