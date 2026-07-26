import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  Building2,
  AlertTriangle,
  Award,
  Cake,
  TrendingUp,
  Clock,
  Briefcase,
  FileText,
  CalendarDays,
  Filter,
  ArrowUpRight,
  ShieldAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';
import { Employee, Department, EmploymentContract, LeaveRequest } from '../types';
import { calculateAge, calculateRetirementInfo } from '../utils/helpers';

interface DashboardViewProps {
  employees: Employee[];
  departments: Department[];
  contracts: EmploymentContract[];
  leaves: LeaveRequest[];
  onNavigate: (module: string) => void;
}

const COLORS = ['#0284c7', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  employees,
  departments,
  contracts,
  leaves,
  onNavigate
}) => {
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedGender, setSelectedGender] = useState<string>('ALL');

  // Filter employees based on selected controls
  const filteredEmployees = employees.filter(e => {
    if (selectedDept !== 'ALL' && e.work.departmentId !== selectedDept) return false;
    if (selectedGender !== 'ALL' && e.gender !== selectedGender) return false;
    return true;
  });

  // Calculate Metrics
  const totalStaff = filteredEmployees.length;
  const maleCount = filteredEmployees.filter(e => e.gender === 'Nam').length;
  const femaleCount = filteredEmployees.filter(e => e.gender === 'Nữ').length;
  const activeCount = filteredEmployees.filter(e => e.work.workStatus === 'Đang công tác').length;
  
  // Payroll type count
  const bienCheCount = filteredEmployees.filter(e => e.work.employmentType === 'Biên chế' || e.work.employmentType === 'PERMANENT' || e.work.employmentType === 'Biên chế chính thức').length;
  const hopDong111Count = filteredEmployees.filter(e => e.work.employmentType.includes('111') || e.work.employmentType.toLowerCase().includes('hợp đồng')).length;

  // Alerts calculations
  const currentMonth = new Date().getMonth() + 1;
  const birthdayThisMonth = filteredEmployees.filter(e => {
    if (!e.dob) return false;
    const m = parseInt(e.dob.split('-')[1]);
    return m === currentMonth;
  });

  // Expiring contracts (<60 days)
  const expiringContracts = contracts.filter(c => c.status === 'SẮP_HẾT_HẠN');

  // Pending leaves
  const pendingLeaves = leaves.filter(l => l.status === 'CHỜ_PHÊ_DUYỆT');

  // Retirement warnings
  const retirementList = filteredEmployees.map(e => ({
    employee: e,
    info: calculateRetirementInfo(e.dob, e.gender)
  })).filter(item => item.info.status === 'SAP_NGHI_HUU');

  // Salary raise pending (due in next 6 months)
  const salaryRaisePending = filteredEmployees.filter(e => {
    if (!e.work.nextSalaryRaiseDate) return false;
    const raiseDate = new Date(e.work.nextSalaryRaiseDate);
    const today = new Date();
    const diffMonths = (raiseDate.getFullYear() - today.getFullYear()) * 12 + (raiseDate.getMonth() - today.getMonth());
    return diffMonths <= 6 && diffMonths >= 0;
  });

  // --- Chart Datasets ---

  // 1. Gender Ratio
  const genderChartData = [
    { name: 'Nam', value: maleCount },
    { name: 'Nữ', value: femaleCount }
  ];

  // 2. Department Stats
  const deptChartData = departments.map(d => {
    const count = filteredEmployees.filter(e => e.work.departmentId === d.id).length;
    return {
      name: d.shortName,
      headcount: count,
      quota: d.assignedQuota
    };
  });

  // 3. Qualification
  const qualMap: Record<string, number> = {};
  filteredEmployees.forEach(e => {
    const q = e.education?.highestQualification || 'Khác';
    qualMap[q] = (qualMap[q] || 0) + 1;
  });
  const qualificationChartData = Object.keys(qualMap).map(k => ({ name: k, value: qualMap[k] }));

  // 4. Political Theory Level
  const theoryMap: Record<string, number> = {};
  filteredEmployees.forEach(e => {
    const t = e.education?.politicalTheory || 'Chưa có';
    theoryMap[t] = (theoryMap[t] || 0) + 1;
  });
  const theoryChartData = Object.keys(theoryMap).map(k => ({ name: k, value: theoryMap[k] }));

  // 5. Age Distribution
  const ageGroups = { 'Dưới 30': 0, '30 - 39': 0, '40 - 49': 0, '50 - 55': 0, 'Trên 55': 0 };
  filteredEmployees.forEach(e => {
    const age = calculateAge(e.dob);
    if (age < 30) ageGroups['Dưới 30']++;
    else if (age <= 39) ageGroups['30 - 39']++;
    else if (age <= 49) ageGroups['40 - 49']++;
    else if (age <= 55) ageGroups['50 - 55']++;
    else ageGroups['Trên 55']++;
  });
  const ageChartData = Object.keys(ageGroups).map(k => ({ name: k, count: ageGroups[k as keyof typeof ageGroups] }));

  // 6. 5-Year Retirement Projection
  const currentYr = new Date().getFullYear();
  const retirementProjection = [0, 1, 2, 3, 4].map(offset => {
    const yr = currentYr + offset;
    const count = filteredEmployees.filter(e => {
      const info = calculateRetirementInfo(e.dob, e.gender);
      if (!e.dob) return false;
      const retYear = parseInt(e.dob.substring(0, 4)) + info.retirementAge;
      return retYear === yr;
    }).length;
    return { year: `Năm ${yr}`, count };
  });

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-blue-900 via-sky-800 to-teal-700 text-white rounded-2xl p-5 shadow-xl border border-sky-600/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4 text-amber-300" />
            ỦY BAN MẶT TRẬN TỔ QUỐC VIỆT NAM TỈNH ĐIỆN BIÊN
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            TRANG TỔNG QUAN HỆ THỐNG QUẢN LÝ NHÂN SỰ
          </h2>
          <p className="text-xs text-sky-100/90 mt-1 max-w-2xl leading-relaxed">
            Hệ thống theo dõi tập trung toàn bộ dữ liệu cán bộ, công chức, viên chức, người lao động, các ban chuyên môn, tổ chức chính trị - xã hội và đơn vị trực thuộc.
          </p>
        </div>

        {/* Global Filter Toolbar */}
        <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-cyan-100 font-medium">
            <Filter className="w-3.5 h-3.5 text-amber-300" />
            <span>Bộ lọc nhanh:</span>
          </div>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-2.5 py-1 text-xs bg-slate-900/80 text-white rounded-lg border border-sky-400/40 focus:outline-none"
          >
            <option value="2026">Năm 2026</option>
            <option value="2025">Năm 2025</option>
          </select>

          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-2.5 py-1 text-xs bg-slate-900/80 text-white rounded-lg border border-sky-400/40 focus:outline-none max-w-[180px] truncate"
          >
            <option value="ALL">Tất cả Đơn vị / Ban</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.shortName}</option>
            ))}
          </select>

          <select
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            className="px-2.5 py-1 text-xs bg-slate-900/80 text-white rounded-lg border border-sky-400/40 focus:outline-none"
          >
            <option value="ALL">Tất cả Giới tính</option>
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
          </select>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">TỔNG NHÂN SỰ</span>
            <div className="p-2 bg-sky-100 dark:bg-sky-900/50 rounded-lg text-sky-600 dark:text-sky-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{totalStaff}</span>
            <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
              {activeCount} đang công tác
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Nam: <strong className="text-sky-700 dark:text-sky-300">{maleCount}</strong> ({Math.round((maleCount/totalStaff||0)*100)}%)</span>
            <span>Nữ: <strong className="text-pink-600 dark:text-pink-400">{femaleCount}</strong> ({Math.round((femaleCount/totalStaff||0)*100)}%)</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">LOẠI BIÊN CHẾ</span>
            <div className="p-2 bg-teal-100 dark:bg-teal-900/50 rounded-lg text-teal-600 dark:text-teal-400">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{bienCheCount}</span>
            <span className="text-[11px] font-medium text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 px-2 py-0.5 rounded-full">
              Biên chế chính thức
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>HĐ NĐ 111: <strong className="text-slate-800 dark:text-slate-200">{hopDong111Count}</strong></span>
            <span>Khác/Tập sự: <strong className="text-slate-800 dark:text-slate-200">{totalStaff - bienCheCount - hopDong111Count}</strong></span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">CẢNH BÁO LƯƠNG & BỔ NHIỆM</span>
            <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg text-amber-600 dark:text-amber-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{salaryRaisePending.length}</span>
            <span className="text-[11px] font-medium text-amber-700 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
              Cần nâng lương
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Sắp hết hạn HĐ: <strong className="text-red-600">{expiringContracts.length}</strong></span>
            <span>Đơn phép chờ duyệt: <strong className="text-sky-600">{pendingLeaves.length}</strong></span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">LỘ TRÌNH NGHỈ HƯU</span>
            <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg text-purple-600 dark:text-purple-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-purple-700 dark:text-purple-400">{retirementList.length}</span>
            <span className="text-[11px] font-medium text-purple-700 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-full">
              Trong 60 tháng tới
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Sinh nhật tháng {currentMonth}: <strong className="text-amber-600">{birthdayThisMonth.length}</strong></span>
            <button
              onClick={() => onNavigate('appointments')}
              className="text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-0.5"
            >
              Chi tiết <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Urgent Warning Notifications Strip */}
      {(expiringContracts.length > 0 || pendingLeaves.length > 0 || salaryRaisePending.length > 0) && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <strong className="font-semibold">Cần xử lý gấp: </strong>
              {expiringContracts.length > 0 && `Có ${expiringContracts.length} hợp đồng lao động sắp hết hạn. `}
              {pendingLeaves.length > 0 && `Có ${pendingLeaves.length} đơn nghỉ phép trực tuyến chờ duyệt. `}
              {salaryRaisePending.length > 0 && `Có ${salaryRaisePending.length} cán bộ cần họp xét nâng lương định kỳ.`}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pendingLeaves.length > 0 && (
              <button
                onClick={() => onNavigate('leaves')}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition"
              >
                Duyệt nghỉ phép ({pendingLeaves.length})
              </button>
            )}
            {expiringContracts.length > 0 && (
              <button
                onClick={() => onNavigate('contracts')}
                className="px-2.5 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-medium transition"
              >
                Gia hạn HĐ ({expiringContracts.length})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Grid of Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Unit Headcount vs Quota */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Cơ cấu Biên chế theo Đơn vị & Ban chuyên môn</h3>
              <p className="text-[11px] text-slate-500">So sánh số lượng thực có vs Chỉ tiêu biên chế được giao</p>
            </div>
            <span className="text-[10px] bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300 font-semibold px-2 py-0.5 rounded">
              {departments.length} đơn vị
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value: any) => [`${value} người`]} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="headcount" name="Hiện có" fill="#0284c7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="quota" name="Chỉ tiêu giao" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Qualification Structure */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Cơ cấu Trình độ Chuyên môn</h3>
              <p className="text-[11px] text-slate-500">Thống kê theo văn bằng chuyên môn cao nhất</p>
            </div>
          </div>

          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={qualificationChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {qualificationChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [`${val} cán bộ`]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Political Theory */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Trình độ Lý luận Chính trị</h3>
              <p className="text-[11px] text-slate-500">Tiêu chuẩn cán bộ, công chức MTTQ Việt Nam</p>
            </div>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={theoryChartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
                <Tooltip formatter={(val: any) => [`${val} cán bộ`]} />
                <Bar dataKey="value" fill="#14b8a6" radius={[0, 4, 4, 0]} name="Số lượng" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Age Distribution & Retirement Projection */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Cơ cấu Độ tuổi Cán bộ</h3>
              <p className="text-[11px] text-slate-500">Phân bố độ tuổi phục vụ quy hoạch kế thừa</p>
            </div>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageChartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(val: any) => [`${val} cán bộ`]} />
                <Bar dataKey="count" name="Số lượng cán bộ" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Birthday of the Month & Retirement Milestone Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Birthdays this month */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Cake className="w-5 h-5 text-pink-500" />
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                Sinh nhật Cán bộ trong tháng {currentMonth}
              </h3>
            </div>
            <span className="text-xs font-semibold bg-pink-100 text-pink-700 dark:bg-pink-950/50 dark:text-pink-300 px-2 py-0.5 rounded-full">
              {birthdayThisMonth.length} người
            </span>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {birthdayThisMonth.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">Không có cán bộ nào có sinh nhật trong tháng này.</p>
            ) : (
              birthdayThisMonth.map((e) => (
                <div key={e.id} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <div className="flex items-center gap-3">
                    <img src={e.avatarUrl} alt={e.fullName} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                    <div>
                      <div className="font-semibold text-xs text-slate-800 dark:text-slate-100">{e.fullName}</div>
                      <div className="text-[10px] text-slate-500">{e.work.position} • {e.work.departmentName}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold text-pink-600 dark:text-pink-400">{e.dob?.split('-').reverse().join('/')}</div>
                    <div className="text-[10px] text-slate-400">{calculateAge(e.dob)} tuổi</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 5-Year Retirement Roadmap Alert */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                Lộ trình Cán bộ sắp nghỉ hưu (60 - 3 tháng)
              </h3>
            </div>
            <button
              onClick={() => onNavigate('appointments')}
              className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline"
            >
              Xem danh sách quy hoạch →
            </button>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {retirementList.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">Không có cán bộ nào trong mốc thông báo nghỉ hưu 60 tháng.</p>
            ) : (
              retirementList.map(({ employee, info }) => (
                <div key={employee.id} className="flex items-center justify-between p-2.5 bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 rounded-xl">
                  <div>
                    <div className="font-semibold text-xs text-slate-800 dark:text-slate-100">{employee.fullName} ({employee.code})</div>
                    <div className="text-[10px] text-slate-500">{employee.work.position} • {employee.work.departmentName}</div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-bold bg-purple-200 text-purple-900 dark:bg-purple-900 dark:text-purple-200 rounded">
                      Cảnh báo: {info.alertMilestone}
                    </span>
                    <div className="text-[10px] text-purple-700 dark:text-purple-300 font-medium mt-0.5">
                      Dự kiến hưu: {info.expectedRetirementDate} ({info.monthsRemaining} tháng)
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
