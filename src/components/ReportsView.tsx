import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Filter,
  Users,
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  PieChart,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import { Employee, Department, EmployeeEvaluation } from '../types';
import { downloadCSV, formatDate, calculateAge } from '../utils/helpers';

interface ReportsViewProps {
  employees: Employee[];
  departments: Department[];
  evaluations?: EmployeeEvaluation[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  employees,
  departments,
  evaluations = []
}) => {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'TABLES'>('DASHBOARD');
  
  // Filters
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [reportType, setReportType] = useState('DANH_SACH_TRICH_NGANG');
  const [evalYear, setEvalYear] = useState<string>('2026');
  const [evalPeriod, setEvalPeriod] = useState<string>('ALL');

  // Filtered employee pool
  const filteredEmployees = employees.filter(e => {
    if (selectedDept !== 'ALL' && e.work.departmentId !== selectedDept) return false;
    return true;
  });

  const totalEmployees = filteredEmployees.length;

  // --- 1. AGE STATISTICS ---
  const ages = filteredEmployees.map(e => calculateAge(e.dob)).filter(a => a > 0);
  const avgAge = ages.length > 0
    ? Math.round((ages.reduce((sum, a) => sum + a, 0) / ages.length) * 10) / 10
    : 0;

  const ageUnder30 = filteredEmployees.filter(e => {
    const a = calculateAge(e.dob);
    return a > 0 && a < 30;
  }).length;

  const age30To40 = filteredEmployees.filter(e => {
    const a = calculateAge(e.dob);
    return a >= 30 && a <= 40;
  }).length;

  const age41To50 = filteredEmployees.filter(e => {
    const a = calculateAge(e.dob);
    return a >= 41 && a <= 50;
  }).length;

  const ageOver50 = filteredEmployees.filter(e => {
    const a = calculateAge(e.dob);
    return a > 50;
  }).length;

  // --- 2. PARTY MEMBER STATISTICS ---
  const partyMembers = filteredEmployees.filter(e => {
    const joinDate = e.party?.partyJoinDate;
    return !!joinDate || e.party?.partyCell || e.party?.partyPosition;
  });

  const totalPartyMembers = partyMembers.length;
  const officialPartyMembers = partyMembers.filter(e => !!e.party?.partyOfficialDate).length;
  const probationaryPartyMembers = totalPartyMembers - officialPartyMembers;
  const nonPartyMembers = totalEmployees - totalPartyMembers;
  const partyPercentage = totalEmployees > 0 ? Math.round((totalPartyMembers / totalEmployees) * 100) : 0;

  // --- 3. EDUCATION & POLITICAL THEORY STATISTICS ---
  const postGrad = filteredEmployees.filter(e => {
    const q = e.education?.highestQualification || '';
    return q.includes('Thạc sĩ') || q.includes('Tiến sĩ') || q.includes('Sau đại học');
  }).length;

  const bachelor = filteredEmployees.filter(e => {
    const q = e.education?.highestQualification || '';
    return q.includes('Đại học') || q.includes('Cử nhân');
  }).length;

  const collegeOrCollege = filteredEmployees.filter(e => {
    const q = e.education?.highestQualification || '';
    return q.includes('Cao đẳng') || q.includes('Trung cấp');
  }).length;

  const otherEducation = totalEmployees - (postGrad + bachelor + collegeOrCollege);

  // Political Theory
  const highPolitical = filteredEmployees.filter(e => {
    const p = e.education?.politicalTheory || '';
    return p.includes('Cao cấp') || p.includes('Cử nhân');
  }).length;

  const midPolitical = filteredEmployees.filter(e => {
    const p = e.education?.politicalTheory || '';
    return p.includes('Trung cấp');
  }).length;

  const basicPolitical = filteredEmployees.filter(e => {
    const p = e.education?.politicalTheory || '';
    return p.includes('Sơ cấp');
  }).length;

  const nonePolitical = totalEmployees - (highPolitical + midPolitical + basicPolitical);

  // --- 4. EVALUATION STATISTICS ---
  const filteredEvaluations = evaluations.filter(ev => {
    if (selectedDept !== 'ALL') {
      const emp = employees.find(e => e.id === ev.employeeId);
      if (emp && emp.work.departmentId !== selectedDept) return false;
    }
    if (evalYear !== 'ALL' && String(ev.year) !== evalYear) return false;
    if (evalPeriod !== 'ALL') {
      const p = ev.period || 'Cả năm';
      if (p !== evalPeriod) return false;
    }
    return true;
  });

  const evalTotal = filteredEvaluations.length;
  const evalExcellent = filteredEvaluations.filter(e => (e.finalClassification || e.finalRating) === 'Hoàn thành xuất sắc nhiệm vụ').length;
  const evalGood = filteredEvaluations.filter(e => (e.finalClassification || e.finalRating) === 'Hoàn thành tốt nhiệm vụ').length;
  const evalCompleted = filteredEvaluations.filter(e => (e.finalClassification || e.finalRating) === 'Hoàn thành nhiệm vụ').length;
  const evalFailed = filteredEvaluations.filter(e => (e.finalClassification || e.finalRating) === 'Không hoàn thành nhiệm vụ').length;

  const handleExportCSV = () => {
    let filename = `Bao_cao_nhan_su_${reportType}_${new Date().toISOString().split('T')[0]}.csv`;
    let rows: string[][] = [];

    if (reportType === 'DANH_SACH_TRICH_NGANG') {
      rows.push(['STT', 'Mã CB', 'Họ và tên', 'Ngày sinh', 'Độ tuổi', 'Giới tính', 'Số CCCD', 'Đơn vị công tác', 'Chức vụ', 'Trình độ CM', 'Lý luận chính trị', 'Đảng viên', 'Ngày vào Đảng', 'Số ĐT']);
      filteredEmployees.forEach((e, idx) => {
        const isParty = !!e.party?.partyJoinDate || !!e.party?.partyCell;
        rows.push([
          String(idx + 1),
          e.code,
          e.fullName,
          formatDate(e.dob),
          String(calculateAge(e.dob)),
          e.gender,
          e.idCardNo,
          e.work.departmentName,
          e.work.position,
          e.education?.highestQualification || '',
          e.education?.politicalTheory || '',
          isParty ? (e.party?.partyOfficialDate ? 'Chính thức' : 'Dự bị') : 'Chưa kết nạp',
          formatDate(e.party?.partyJoinDate),
          e.contact.phone
        ]);
      });
    } else if (reportType === 'THONG_KE_DANG_VIEN') {
      rows.push(['STT', 'Mã CB', 'Họ và tên', 'Đơn vị', 'Chức vụ', 'Ngày vào Đảng', 'Ngày chính thức', 'Số thẻ Đảng', 'Chi bộ', 'Lý luận chính trị']);
      partyMembers.forEach((e, idx) => {
        rows.push([
          String(idx + 1),
          e.code,
          e.fullName,
          e.work.departmentName,
          e.work.position,
          formatDate(e.party?.partyJoinDate),
          formatDate(e.party?.partyOfficialDate),
          e.party?.partyCardNo || '—',
          e.party?.partyCell || '—',
          e.education?.politicalTheory || '—'
        ]);
      });
    } else {
      rows.push(['STT', 'Đơn vị', 'Biên chế giao', 'Hiện có', 'Nam', 'Nữ', 'Đảng viên', 'Sau ĐH / ĐH', 'Cao cấp LLCT']);
      departments.forEach((d, idx) => {
        const dEmps = employees.filter(e => e.work.departmentId === d.id);
        const dParty = dEmps.filter(e => !!e.party?.partyJoinDate || !!e.party?.partyCell).length;
        rows.push([
          String(idx + 1),
          d.name,
          String(d.assignedQuota),
          String(dEmps.length),
          String(dEmps.filter(e => e.gender === 'Nam').length),
          String(dEmps.filter(e => e.gender === 'Nữ').length),
          String(dParty),
          String(dEmps.filter(e => (e.education?.highestQualification || '').includes('Thạc sĩ') || (e.education?.highestQualification || '').includes('Đại học')).length),
          String(dEmps.filter(e => (e.education?.politicalTheory || '').includes('Cao cấp') || (e.education?.politicalTheory || '').includes('Cử nhân')).length)
        ]);
      });
    }

    downloadCSV(filename, rows);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-sky-600" />
            BÁO CÁO & THỐNG KÊ TỔNG HỢP NHÂN SỰ
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Bảng theo dõi chỉ số độ tuổi, tỷ lệ Đảng viên, trình độ chuyên môn, lý luận chính trị và xếp loại chất lượng cán bộ
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab View Selector */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('DASHBOARD')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'DASHBOARD'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <PieChart className="w-4 h-4" /> Bảng Thống kê (Dashboard)
            </button>
            <button
              onClick={() => setActiveTab('TABLES')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'TABLES'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" /> Danh sách Trích ngang
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Xuất Excel
          </button>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sky-600" />
          <span className="font-bold text-slate-700 dark:text-slate-300">Lọc theo Đơn vị:</span>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="ALL">-- Tất cả Đơn vị / Ban phòng ({employees.length} cán bộ) --</option>
            {departments.map(d => {
              const count = employees.filter(e => e.work.departmentId === d.id).length;
              return <option key={d.id} value={d.id}>{d.shortName} ({count} CB)</option>;
            })}
          </select>
        </div>

        <div className="flex items-center gap-2 text-slate-500">
          <Users className="w-4 h-4 text-sky-600" />
          <span>Tổng số nhân sự đang phân tích: <strong className="text-sky-700 dark:text-sky-400 font-black">{totalEmployees} cán bộ</strong></span>
        </div>
      </div>

      {/* TAB 1: DASHBOARD STATS */}
      {activeTab === 'DASHBOARD' && (
        <div className="space-y-6">
          {/* Section 1 & 2 Grid: Age & Party */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 1. THỐNG KÊ ĐỘ TUỔI */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-500" />
                  THỐNG KÊ CƠ CẤU ĐỘ TUỔI CÁN BỘ
                </h3>
                <span className="px-2.5 py-1 text-xs font-black bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-lg">
                  Tuổi TB: {avgAge} tuổi
                </span>
              </div>

              {/* Progress Bar & Breakdown */}
              <div className="space-y-3 text-xs">
                {/* Under 30 */}
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-slate-700 dark:text-slate-300">Dưới 30 tuổi (&lt; 30):</span>
                    <span className="font-bold text-sky-600">
                      {ageUnder30} cán bộ ({totalEmployees > 0 ? Math.round((ageUnder30 / totalEmployees) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-sky-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${totalEmployees > 0 ? (ageUnder30 / totalEmployees) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* 30 - 40 */}
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-slate-700 dark:text-slate-300">Từ 30 đến 40 tuổi (30 - 40):</span>
                    <span className="font-bold text-emerald-600">
                      {age30To40} cán bộ ({totalEmployees > 0 ? Math.round((age30To40 / totalEmployees) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${totalEmployees > 0 ? (age30To40 / totalEmployees) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* 41 - 50 */}
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-slate-700 dark:text-slate-300">Từ 41 đến 50 tuổi (41 - 50):</span>
                    <span className="font-bold text-indigo-600">
                      {age41To50} cán bộ ({totalEmployees > 0 ? Math.round((age41To50 / totalEmployees) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${totalEmployees > 0 ? (age41To50 / totalEmployees) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Over 50 */}
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-slate-700 dark:text-slate-300">Trên 50 tuổi (&gt; 50):</span>
                    <span className="font-bold text-purple-600">
                      {ageOver50} cán bộ ({totalEmployees > 0 ? Math.round((ageOver50 / totalEmployees) * 100) : 0}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${totalEmployees > 0 ? (ageOver50 / totalEmployees) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Age Summary Stat Pills */}
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                <div className="p-2 bg-sky-50 dark:bg-sky-950/40 rounded-xl">
                  <div className="text-[10px] text-slate-500 font-semibold">&lt; 30 tuổi</div>
                  <div className="text-base font-extrabold text-sky-700 dark:text-sky-400">{ageUnder30}</div>
                </div>
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl">
                  <div className="text-[10px] text-slate-500 font-semibold">30 - 40 tuổi</div>
                  <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">{age30To40}</div>
                </div>
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl">
                  <div className="text-[10px] text-slate-500 font-semibold">41 - 50 tuổi</div>
                  <div className="text-base font-extrabold text-indigo-700 dark:text-indigo-400">{age41To50}</div>
                </div>
                <div className="p-2 bg-purple-50 dark:bg-purple-950/40 rounded-xl">
                  <div className="text-[10px] text-slate-500 font-semibold">&gt; 50 tuổi</div>
                  <div className="text-base font-extrabold text-purple-700 dark:text-purple-400">{ageOver50}</div>
                </div>
              </div>
            </div>

            {/* 2. THỐNG KÊ ĐẢNG VIÊN */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Award className="w-4 h-4 text-rose-600" />
                  THỐNG KÊ ĐẢNG VIÊN ĐẢNG CỘNG SẢN VIỆT NAM
                </h3>
                <span className="px-2.5 py-1 text-xs font-black bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-lg">
                  Tỷ lệ Đảng viên: {partyPercentage}%
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900 rounded-xl space-y-1">
                  <div className="text-xs font-semibold text-rose-700 dark:text-rose-400">TỔNG ĐẢNG VIÊN</div>
                  <div className="text-2xl font-black text-rose-600">{totalPartyMembers}</div>
                  <div className="text-[10px] text-slate-500">{partyPercentage}% tổng nhân sự</div>
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 rounded-xl space-y-1">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">ĐẢNG VIÊN CHÍNH THỨC</div>
                  <div className="text-2xl font-black text-emerald-600">{officialPartyMembers}</div>
                  <div className="text-[10px] text-slate-500">
                    {totalPartyMembers > 0 ? `${Math.round((officialPartyMembers / totalPartyMembers) * 100)}% trong Đảng viên` : '0%'}
                  </div>
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900 rounded-xl space-y-1">
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">ĐẢNG VIÊN DỰ BỊ</div>
                  <div className="text-2xl font-black text-amber-600">{probationaryPartyMembers}</div>
                  <div className="text-[10px] text-slate-500">
                    {totalPartyMembers > 0 ? `${Math.round((probationaryPartyMembers / totalPartyMembers) * 100)}% trong Đảng viên` : '0%'}
                  </div>
                </div>
              </div>

              {/* Visual Breakdown Bar */}
              <div className="space-y-2 text-xs pt-2">
                <div className="flex justify-between font-semibold">
                  <span>Cơ cấu Đảng viên / Quần chúng:</span>
                  <span className="text-slate-500">
                    Chưa kết nạp Đảng: <strong className="text-slate-700 dark:text-slate-300">{nonPartyMembers} cán bộ</strong> ({totalEmployees > 0 ? Math.round((nonPartyMembers / totalEmployees) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden flex">
                  <div
                    className="bg-emerald-500 h-3 transition-all duration-500"
                    style={{ width: `${totalEmployees > 0 ? (officialPartyMembers / totalEmployees) * 100 : 0}%` }}
                    title={`Chính thức: ${officialPartyMembers}`}
                  />
                  <div
                    className="bg-amber-400 h-3 transition-all duration-500"
                    style={{ width: `${totalEmployees > 0 ? (probationaryPartyMembers / totalEmployees) * 100 : 0}%` }}
                    title={`Dự bị: ${probationaryPartyMembers}`}
                  />
                  <div
                    className="bg-slate-300 dark:bg-slate-700 h-3 transition-all duration-500"
                    style={{ width: `${totalEmployees > 0 ? (nonPartyMembers / totalEmployees) * 100 : 0}%` }}
                    title={`Quần chúng: ${nonPartyMembers}`}
                  />
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Chính thức ({officialPartyMembers})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span> Dự bị ({probationaryPartyMembers})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span> Chưa kết nạp ({nonPartyMembers})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3 & 4 Grid: Education & Performance Evaluations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 3. THỐNG KÊ TRÌNH ĐỘ CHUYÊN MÔN & LÝ LUẬN CHÍNH TRỊ */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-sky-600" />
                  THỐNG KÊ TRÌNH ĐỘ CHUYÊN MÔN & LÝ LUẬN CHÍNH TRỊ
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Qualification Column */}
                <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <div className="font-bold text-sky-700 dark:text-sky-400 flex items-center gap-1.5 pb-1 border-b border-slate-200 dark:border-slate-700">
                    <BookOpen className="w-3.5 h-3.5" /> Trình độ Chuyên môn
                  </div>
                  
                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">Sau Đại học (Thạc sĩ/Tiến sĩ):</span>
                    <span className="font-black text-sky-600">{postGrad} CB</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">Đại học:</span>
                    <span className="font-black text-emerald-600">{bachelor} CB</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">Cao đẳng / Trung cấp:</span>
                    <span className="font-black text-indigo-600">{collegeOrCollege} CB</span>
                  </div>

                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-600 dark:text-slate-400">Trình độ Khác / Sơ cấp:</span>
                    <span className="font-bold text-slate-500">{otherEducation} CB</span>
                  </div>
                </div>

                {/* Political Theory Column */}
                <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  <div className="font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1.5 pb-1 border-b border-slate-200 dark:border-slate-700">
                    <Sparkles className="w-3.5 h-3.5" /> Lý luận chính trị
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">Cử nhân / Cao cấp LLCT:</span>
                    <span className="font-black text-teal-600">{highPolitical} CB</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">Trung cấp LLCT:</span>
                    <span className="font-black text-sky-600">{midPolitical} CB</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">Sơ cấp LLCT:</span>
                    <span className="font-black text-amber-600">{basicPolitical} CB</span>
                  </div>

                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-600 dark:text-slate-400">Chưa qua đào tạo LLCT:</span>
                    <span className="font-bold text-slate-500">{nonePolitical} CB</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. THỐNG KÊ XẾP LOẠI CHẤT LƯỢNG CÁN BỘ */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                  THỐNG KÊ ĐÁNH GIÁ, XẾP LOẠI CHẤT LƯỢNG
                </h3>

                <div className="flex items-center gap-2">
                  {/* Filter Year */}
                  <select
                    value={evalYear}
                    onChange={(e) => setEvalYear(e.target.value)}
                    className="px-2 py-1 text-[11px] font-bold bg-slate-100 dark:bg-slate-800 border rounded-lg focus:outline-none"
                  >
                    <option value="2026">Năm 2026</option>
                    <option value="2025">Năm 2025</option>
                    <option value="ALL">Tất cả các năm</option>
                  </select>

                  {/* Filter Period */}
                  <select
                    value={evalPeriod}
                    onChange={(e) => setEvalPeriod(e.target.value)}
                    className="px-2 py-1 text-[11px] font-bold bg-slate-100 dark:bg-slate-800 border rounded-lg focus:outline-none text-sky-700 dark:text-sky-400"
                  >
                    <option value="ALL">Tất cả Kỳ</option>
                    <option value="Quý I">Quý I</option>
                    <option value="Quý II">Quý II</option>
                    <option value="Quý III">Quý III</option>
                    <option value="Quý IV">Quý IV</option>
                    <option value="Cả năm">Cả năm</option>
                  </select>
                </div>
              </div>

              {/* Evaluation Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-amber-800 dark:text-amber-300 font-bold">
                    <span>XUẤT SẮC</span>
                    <span className="text-xs">★</span>
                  </div>
                  <div className="text-2xl font-black text-amber-600">{evalExcellent}</div>
                  <div className="text-[10px] text-slate-500">
                    {evalTotal > 0 ? `${Math.round((evalExcellent / evalTotal) * 100)}% tổng số phiếu` : '0%'}
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 font-bold">
                    <span>HOÀN THÀNH TỐT</span>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-2xl font-black text-emerald-600">{evalGood}</div>
                  <div className="text-[10px] text-slate-500">
                    {evalTotal > 0 ? `${Math.round((evalGood / evalTotal) * 100)}% tổng số phiếu` : '0%'}
                  </div>
                </div>

                <div className="p-3 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-sky-800 dark:text-sky-300 font-bold">
                    <span>HOÀN THÀNH</span>
                  </div>
                  <div className="text-2xl font-black text-sky-600">{evalCompleted}</div>
                  <div className="text-[10px] text-slate-500">
                    {evalTotal > 0 ? `${Math.round((evalCompleted / evalTotal) * 100)}% tổng số phiếu` : '0%'}
                  </div>
                </div>

                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-rose-800 dark:text-rose-300 font-bold">
                    <span>KHÔNG HOÀN THÀNH</span>
                  </div>
                  <div className="text-2xl font-black text-rose-600">{evalFailed}</div>
                  <div className="text-[10px] text-slate-500">
                    {evalTotal > 0 ? `${Math.round((evalFailed / evalTotal) * 100)}% tổng số phiếu` : '0%'}
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 italic bg-slate-50 dark:bg-slate-800 p-2 rounded-xl text-center">
                Tổng cộng có <strong>{evalTotal} phiếu đánh giá</strong> ghi nhận cho bộ lọc đã chọn.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DATA TABLES & EXPORTS */}
      {activeTab === 'TABLES' && (
        <div className="space-y-4">
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1 text-slate-600 dark:text-slate-400">Loại mẫu báo cáo:</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="px-3 py-1.5 bg-white dark:bg-slate-900 border rounded-lg font-semibold text-sky-700 dark:text-sky-400 focus:outline-none"
              >
                <option value="DANH_SACH_TRICH_NGANG">Mẫu 1: Danh sách trích ngang toàn bộ cán bộ</option>
                <option value="THONG_KE_DANG_VIEN">Mẫu 2: Danh sách Cán bộ là Đảng viên Đảng CSVN</option>
                <option value="THONG_KE_DON_VI">Mẫu 3: Báo cáo tổng hợp chất lượng cán bộ theo Đơn vị</option>
              </select>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-4 space-y-4">
            <div className="text-center py-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base uppercase text-slate-900 dark:text-slate-100">
                ỦY BAN MẶT TRẬN TỔ QUỐC VIỆT NAM TỈNH ĐIỆN BIÊN
              </h3>
              <h4 className="font-extrabold text-sm text-sky-700 dark:text-sky-400 mt-1 uppercase">
                {reportType === 'DANH_SACH_TRICH_NGANG' ? 'DANH SÁCH TRÍCH NGANG CÁN BỘ, CÔNG CHỨC, VIÊN CHỨC VÀ NGƯỜI LAO ĐỘNG' :
                 reportType === 'THONG_KE_DANG_VIEN' ? 'DANH SÁCH CÁN BỘ LÀ ĐẢNG VIÊN ĐẢNG CỘNG SẢN VIỆT NAM' :
                 'BÁO CÁO THỐNG KÊ SỐ LƯỢNG VÀ CHẤT LƯỢNG CÁN BỘ THEO ĐƠN VỊ'}
              </h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    <th className="p-2 border border-slate-200 dark:border-slate-700">STT</th>
                    <th className="p-2 border border-slate-200 dark:border-slate-700">Họ và tên</th>
                    <th className="p-2 border border-slate-200 dark:border-slate-700">Mã CB</th>
                    <th className="p-2 border border-slate-200 dark:border-slate-700">Ngày sinh (Độ tuổi)</th>
                    <th className="p-2 border border-slate-200 dark:border-slate-700">Chức vụ & Đơn vị</th>
                    <th className="p-2 border border-slate-200 dark:border-slate-700">Trình độ CM</th>
                    <th className="p-2 border border-slate-200 dark:border-slate-700">Lý luận CT</th>
                    <th className="p-2 border border-slate-200 dark:border-slate-700">Ngày vào Đảng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEmployees.map((e, idx) => {
                    const age = calculateAge(e.dob);
                    const isParty = !!e.party?.partyJoinDate || !!e.party?.partyCell;

                    return (
                      <tr key={e.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-2 border border-slate-200 dark:border-slate-700 font-bold text-center">{idx + 1}</td>
                        <td className="p-2 border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-slate-100">{e.fullName}</td>
                        <td className="p-2 border border-slate-200 dark:border-slate-700 font-mono text-sky-700 dark:text-sky-400">{e.code}</td>
                        <td className="p-2 border border-slate-200 dark:border-slate-700">
                          {formatDate(e.dob)} <span className="text-[10px] text-slate-400 font-normal">({age > 0 ? `${age} tuổi` : '—'})</span>
                        </td>
                        <td className="p-2 border border-slate-200 dark:border-slate-700">{e.work.position} • {e.work.departmentName}</td>
                        <td className="p-2 border border-slate-200 dark:border-slate-700">{e.education?.highestQualification || '—'} ({e.education?.major || '—'})</td>
                        <td className="p-2 border border-slate-200 dark:border-slate-700 font-medium text-teal-700 dark:text-teal-400">{e.education?.politicalTheory || '—'}</td>
                        <td className="p-2 border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 font-medium">
                          {isParty ? formatDate(e.party?.partyJoinDate) : <span className="text-slate-400 font-normal">Chưa kết nạp</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
