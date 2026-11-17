import React, { useMemo } from 'react';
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
  ShieldAlert,
  Activity,
  CheckCircle2,
  Clock,
  Layers,
  ArrowUpRight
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

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend: 'up' | 'down';
  trendValue: string;
  vsText: string;
  isRTL: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue, 
  vsText, 
  isRTL 
}) => (
  <div className="bg-white dark:bg-slate-800 p-7 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
    <div className="flex items-center justify-between relative z-10">
      <div>
        <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{title}</p>
        <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-2 tabular-nums">{value}</h3>
      </div>
      <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl group-hover:scale-110 transition-transform">
        <Icon size={28} />
      </div>
    </div>
    <div className="mt-4 flex items-center text-[10px] font-black uppercase tracking-wider relative z-10 gap-1.5">
      {trend === 'up' ? (
        <TrendingUp size={15} className="text-emerald-500 shrink-0" />
      ) : (
        <TrendingDown size={15} className="text-rose-500 shrink-0" />
      )}
      <span className={trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}>
        {trendValue}
      </span>
      <span className="text-gray-400">{vsText}</span>
    </div>
    <div className={`absolute top-0 ${isRTL ? 'left-0' : 'right-0'} p-4 opacity-5 pointer-events-none group-hover:scale-125 transition-transform`}>
      <Icon size={140} />
    </div>
  </div>
);

export const Dashboard = () => {
  const { 
    students, 
    instructors, 
    faculties, 
    transactions, 
    exams, 
    courses,
    classes,
    auditLogs,
    canAccessTab, 
    t, 
    theme 
  } = useData();

  const isRTL = theme.language === 'ar';

  if (!canAccessTab('dashboard', 'Summary')) {
    return (
      <div className="h-full flex items-center justify-center opacity-40 text-center flex-col gap-4 py-24">
        <div className="p-6 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-3xl border border-rose-100 dark:border-rose-900/40 shadow-inner">
          <ShieldAlert size={56} />
        </div>
        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
          {t('restrictedSummaryNode')}
        </h3>
      </div>
    );
  }

  // Enrollment data by faculty
  const enrollmentData = useMemo(() => {
    return faculties.map(f => ({
      name: f.code || f.name,
      fullName: f.name,
      count: students.filter(s => s.faculty === f.name).length
    }));
  }, [faculties, students]);

  // Revenue telemetry data
  const revenueData = useMemo(() => {
    return [
      { name: t('month1'), income: 4200 },
      { name: t('month2'), income: 4650 },
      { name: t('month3'), income: 5300 },
      { name: t('month4'), income: 4950 },
      { name: t('month5'), income: 6400 }
    ];
  }, [t]);

  // Recent 5 audit/activity records
  const recentActivities = useMemo(() => {
    return [...auditLogs]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 4);
  }, [auditLogs]);

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREATE':
        return { label: isRTL ? 'إضافة' : 'Create', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40' };
      case 'UPDATE':
        return { label: isRTL ? 'تعديل' : 'Update', color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border-blue-200 dark:border-blue-800/40' };
      case 'DELETE':
        return { label: isRTL ? 'حذف' : 'Delete', color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800/40' };
      case 'SECURITY_EVENT':
        return { label: isRTL ? 'أمان' : 'Security', color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800/40' };
      default:
        return { label: action, color: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600' };
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Executive Summary Header */}
      <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm relative overflow-hidden">
        {/* Subtle top accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-sky-500 opacity-90" />

        <div className="p-6 sm:p-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
          {/* Left Identity Block */}
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 text-white shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15 flex items-center justify-center shrink-0">
              <LayoutDashboard size={28} />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[var(--color-primary)] dark:text-indigo-400 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{theme.language === 'so' ? 'Xogta Maamulka ee Tooska ah' : isRTL ? 'ملخص الأداء المؤسسي' : 'Live Institutional Telemetry'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                {t('executiveSummary')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1 line-clamp-2">
                {t('institutionalMetrics')}
              </p>
            </div>
          </div>

          {/* Right Live Quick-Summary Strip */}
          <div className="grid grid-cols-3 gap-2.5 w-full lg:w-auto lg:min-w-[400px] p-2 rounded-2xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70 shrink-0">
            <div className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <BookOpen size={12} className="text-indigo-500 shrink-0" />
                <span className="truncate">{t('activeCourses')}</span>
              </div>
              <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1 leading-none">
                {courses.length}
              </p>
            </div>

            <div className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Layers size={12} className="text-purple-500 shrink-0" />
                <span className="truncate">{theme.language === 'so' ? 'Fasallada' : isRTL ? 'الفصول' : 'Classes'}</span>
              </div>
              <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-1 leading-none">
                {classes.length}
              </p>
            </div>

            <div className="px-3 py-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 shadow-2xs">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                <span className="truncate">{t('systemHealth')}</span>
              </div>
              <p className="text-lg font-black text-emerald-700 dark:text-emerald-300 tabular-nums mt-1 leading-none">
                99.9%
              </p>
            </div>
          </div>
        </div>

        {/* Subtle Watermark */}
        <div className={`absolute bottom-0 ${isRTL ? 'left-0' : 'right-0'} p-4 opacity-[0.03] pointer-events-none`}>
          <Activity size={160} />
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={t('activeStudents')} 
          value={students.length} 
          icon={Users} 
          trend="up" 
          trendValue="+12%" 
          vsText={t('vsLastCycle')}
          isRTL={isRTL}
        />
        <StatCard 
          title={t('academicUnits')} 
          value={faculties.length} 
          icon={Building2} 
          trend="up" 
          trendValue="+1" 
          vsText={t('vsLastCycle')}
          isRTL={isRTL}
        />
        <StatCard 
          title={t('staffPersonnel')} 
          value={instructors.length} 
          icon={GraduationCap} 
          trend="up" 
          trendValue="+5%" 
          vsText={t('vsLastCycle')}
          isRTL={isRTL}
        />
        <StatCard 
          title={t('cycleAssessments')} 
          value={exams.length} 
          icon={Calendar} 
          trend="up" 
          trendValue="+2" 
          vsText={t('vsLastCycle')}
          isRTL={isRTL}
        />
      </div>

      {/* Analytics Visualizers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cycle Revenue Card */}
        <div className="bg-white dark:bg-slate-800 p-8 sm:p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                {t('cycleRevenue')}
              </h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">
                {t('financialVelocity')}
              </p>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl shadow-inner">
              <DollarSign size={22} />
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700 }} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700 }} 
                />
                <Tooltip 
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, t('revenue')]}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '1rem',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 700,
                    direction: isRTL ? 'rtl' : 'ltr',
                    textAlign: isRTL ? 'right' : 'left'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#6366f1" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorIncome)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Population Spread Card */}
        <div className="bg-white dark:bg-slate-800 p-8 sm:p-10 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col h-[500px]">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                {t('populationSpread')}
              </h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">
                {t('enrollmentByUnit')}
              </p>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl shadow-inner">
              <Users size={22} />
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enrollmentData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700 }} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700 }} 
                />
                <Tooltip 
                  formatter={(val: any) => [val, t('studentsCount')]}
                  labelFormatter={(label: any) => `${t('faculty')}: ${label}`}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '1rem',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 700,
                    direction: isRTL ? 'rtl' : 'ltr',
                    textAlign: isRTL ? 'right' : 'left'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#6366f1" 
                  radius={[12, 12, 0, 0]} 
                  barSize={46} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tertiary Institutional Pulse: Modules & Recent Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Indicators Card */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-1">
            <h4 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
              {isRTL ? 'المؤشرات السريعة' : 'Operational Status'}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isRTL ? 'بيانات الجودة وجاهزية الخدمات المؤسسية' : 'Platform health & academic availability'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl flex items-center justify-between border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-xl">
                  <BookOpen size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">{t('activeCourses')}</p>
                  <p className="text-[10px] text-gray-400">{isRTL ? 'المناهج المعتمدة' : 'Registered modules'}</p>
                </div>
              </div>
              <span className="text-lg font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                {courses.length}
              </span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl flex items-center justify-between border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 rounded-xl">
                  <Layers size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">{isRTL ? 'الفصول الدراسية' : 'Active Classes'}</p>
                  <p className="text-[10px] text-gray-400">{isRTL ? 'المجموعات التعليمية' : 'Cohort streams'}</p>
                </div>
              </div>
              <span className="text-lg font-black text-purple-600 dark:text-purple-400 tabular-nums">
                {classes.length}
              </span>
            </div>

            <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-2xl flex items-center justify-between border border-emerald-100 dark:border-emerald-900/30">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 rounded-xl">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300">{t('systemHealth')}</p>
                  <p className="text-[10px] text-emerald-700/80 dark:text-emerald-400">{t('operational')}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-[10px] font-black text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                99.9%
              </span>
            </div>
          </div>
        </div>

        {/* Recent Real-Time Institutional Activity Log */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
                  {t('recentActivity')}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {t('recentActivitySub')}
                </p>
              </div>
              <div className="p-2.5 bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-gray-400 rounded-xl">
                <Clock size={18} />
              </div>
            </div>

            <div className="space-y-3">
              {recentActivities.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-6 text-center">
                  {isRTL ? 'لا توجد أنشطة مسجلة حالياً.' : 'No audit telemetry recorded yet.'}
                </p>
              ) : (
                recentActivities.map(log => {
                  const badge = getActionBadge(log.action);
                  return (
                    <div 
                      key={log.id} 
                      className="p-3.5 bg-gray-50/70 dark:bg-slate-900/40 rounded-2xl flex items-center justify-between gap-4 border border-gray-100 dark:border-slate-800 hover:border-indigo-100 transition-colors"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <span className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg border shrink-0 ${badge.color}`}>
                          {badge.label}
                        </span>
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate">
                            {log.details}
                          </p>
                          <p className="text-[10px] text-gray-400 truncate mt-0.5">
                            {log.affectedNode || log.entity} • <span className="font-semibold text-gray-500 dark:text-gray-300">{log.username}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 tabular-nums shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
