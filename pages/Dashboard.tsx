
import React from 'react';
import { useData } from '../services/dataService';
import { 
  Users, 
  GraduationCap, 
  DollarSign, 
  Calendar,
  Building2,
  TrendingUp,
  TrendingDown,
  BookOpen,
  LayoutDashboard,
  // Fix: Added missing icon imports for line 59 and line 82
  ShieldAlert,
  Activity
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const StatCard = ({ title, value, icon: Icon, trend, trendValue }: any) => (
  <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
    <div className="flex items-center justify-between relative z-10">
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{title}</p>
        <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-2 tabular-nums">{value}</h3>
      </div>
      <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform">
        <Icon size={28} />
      </div>
    </div>
    <div className="mt-4 flex items-center text-[10px] font-black uppercase tracking-wider relative z-10">
      {trend === 'up' ? (
        <TrendingUp size={16} className="text-emerald-500 mr-1.5" />
      ) : (
        <TrendingDown size={16} className="text-rose-500 mr-1.5" />
      )}
      <span className={trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}>
        {trendValue}
      </span>
      <span className="text-gray-400 ml-1.5">vs last cycle</span>
    </div>
    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-125 transition-transform"><Icon size={150} /></div>
  </div>
);

export const Dashboard = () => {
  const { students, instructors, faculties, transactions, exams, canAccessTab } = useData();

  if (!canAccessTab('dashboard', 'Summary')) {
    return (
        <div className="h-full flex items-center justify-center opacity-30 text-center flex-col gap-4">
            {/* Fix: ShieldAlert icon used here requires import */}
            <ShieldAlert size={64} />
            <p className="text-xl font-black uppercase">Summary Node Restricted</p>
        </div>
    );
  }

  const enrollmentData = faculties.map(f => ({
      name: f.code,
      count: students.filter(s => s.faculty === f.name).length
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
         <div className="flex items-center gap-6 relative z-10">
            <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-600/20">
               <LayoutDashboard size={40} />
            </div>
            <div>
               <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Executive Summary</h2>
               <p className="text-sm text-gray-500 font-medium italic">High-level institutional telemetry and performance metrics</p>
            </div>
         </div>
         {/* Fix: Activity icon used here requires import */}
         <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none transition-transform group-hover:scale-110"><Activity size={180} /></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Students" value={students.length} icon={Users} trend="up" trendValue="+12%" />
        <StatCard title="Academic Units" value={faculties.length} icon={Building2} trend="up" trendValue="+1" />
        <StatCard title="Staff Personnel" value={instructors.length} icon={GraduationCap} trend="up" trendValue="+5%" />
        <StatCard title="Cycle Assessments" value={exams.length} icon={Calendar} trend="up" trendValue="+2" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
          <div className="flex justify-between items-center mb-10">
             <div><h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Cycle Revenue</h3><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Financial Velocity</p></div>
             <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shadow-inner"><DollarSign size={20} /></div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[{ name: 'Month 1', income: 4000 }, { name: 'Month 2', income: 4500 }, { name: 'Month 3', income: 5200 }, { name: 'Month 4', income: 4800 }, { name: 'Month 5', income: 6100 }]}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 900}} />
                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 900}} />
                <Tooltip />
                <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={5} fillOpacity={1} fill="url(#colorIncome)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
          <div className="flex justify-between items-center mb-10">
             <div><h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Population Spread</h3><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Enrollment by Unit</p></div>
             <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl shadow-inner"><Users size={20} /></div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enrollmentData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 900}} />
                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 900}} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[12, 12, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
