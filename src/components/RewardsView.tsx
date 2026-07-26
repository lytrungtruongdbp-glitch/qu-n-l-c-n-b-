import React, { useState } from 'react';
import { Award, Plus, Search, Download, Star, Medal, Trophy, FileText, X, Pencil, Trash2 } from 'lucide-react';
import { Employee, RewardItem } from '../types';
import { formatDate, downloadCSV } from '../utils/helpers';

interface RewardsViewProps {
  employees: Employee[];
  onUpdateEmployee?: (emp: Employee) => void;
}

export const RewardsView: React.FC<RewardsViewProps> = ({ employees, onUpdateEmployee }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedForm, setSelectedForm] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // Edit modal state
  const [editingReward, setEditingReward] = useState<any | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form state for adding new reward
  const [employeeId, setEmployeeId] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [emulationTitle, setEmulationTitle] = useState('Lao động tiên tiến');
  const [rewardForm, setRewardForm] = useState('Bằng khen của Chủ tịch Ủy ban nhân dân tỉnh');
  const [level, setLevel] = useState('Cấp Tỉnh');
  const [decisionNo, setDecisionNo] = useState('125/QĐ-UBND');
  const [decisionDate, setDecisionDate] = useState('2025-12-25');
  const [achievementSummary, setAchievementSummary] = useState('Có thành tích xuất sắc trong công tác Mặt trận năm 2025');

  // Form state for editing reward
  const [editEmployeeId, setEditEmployeeId] = useState('');
  const [editYear, setEditYear] = useState<number>(new Date().getFullYear());
  const [editEmulationTitle, setEditEmulationTitle] = useState('');
  const [editRewardForm, setEditRewardForm] = useState('');
  const [editLevel, setEditLevel] = useState('Cấp Tỉnh');
  const [editDecisionNo, setEditDecisionNo] = useState('');
  const [editDecisionDate, setEditDecisionDate] = useState('');
  const [editAchievementSummary, setEditAchievementSummary] = useState('');

  // Extract all rewards safely from employees
  const allRewards = employees.flatMap(emp =>
    (emp.rewards || []).map(r => {
      const rwForm = r.rewardForm || (r as any).rewardTitle || 'Khen thưởng';
      const emuTitle = r.emulationTitle || '';
      const dateStr = r.decisionDate || (r as any).signDate || '';
      const yr = r.year || (dateStr ? parseInt(dateStr.substring(0, 4)) : 2025);
      const lvl = r.level || (r as any).issuingAuthority || 'Cấp Tỉnh';
      const summary = r.achievementSummary || (r as any).notes || '';

      return {
        ...r,
        year: yr,
        emulationTitle: emuTitle,
        rewardForm: rwForm,
        level: lvl,
        decisionNo: r.decisionNo || '—',
        decisionDate: dateStr,
        achievementSummary: summary,
        employeeId: emp.id,
        employeeCode: emp.code,
        employeeName: emp.fullName,
        departmentName: emp.work?.departmentName || '—',
        position: emp.work?.position || '—'
      };
    })
  );

  const filteredRewards = allRewards.filter(r => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchName = r.employeeName.toLowerCase().includes(term);
      const matchCode = r.employeeCode.toLowerCase().includes(term);
      const matchForm = r.rewardForm.toLowerCase().includes(term);
      const matchEmu = r.emulationTitle.toLowerCase().includes(term);
      const matchDecision = r.decisionNo.toLowerCase().includes(term);
      if (!matchName && !matchCode && !matchForm && !matchEmu && !matchDecision) {
        return false;
      }
    }
    if (selectedYear !== 'ALL') {
      if (String(r.year) !== selectedYear) return false;
    }
    if (selectedForm !== 'ALL') {
      const formTerm = selectedForm.toLowerCase();
      const match1 = r.rewardForm.toLowerCase().includes(formTerm);
      const match2 = r.emulationTitle.toLowerCase().includes(formTerm);
      if (!match1 && !match2) return false;
    }
    return true;
  });

  const handleExportCSV = () => {
    const rows = [
      ['STT', 'Mã CB', 'Họ và tên', 'Đơn vị', 'Danh hiệu thi đua', 'Hình thức khen thưởng', 'Cấp khen thưởng', 'Số Quyết định', 'Ngày ký', 'Thành tích / Ghi chú'],
      ...filteredRewards.map((r, idx) => [
        String(idx + 1),
        r.employeeCode,
        r.employeeName,
        r.departmentName,
        r.emulationTitle || '—',
        r.rewardForm,
        r.level,
        r.decisionNo,
        formatDate(r.decisionDate),
        r.achievementSummary || '—'
      ])
    ];
    downloadCSV(`Danh_sach_khen_thuong_MTTQ_DienBien_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === employeeId);
    if (!emp) return;

    const newReward: RewardItem = {
      id: `RW-${Date.now()}`,
      year: Number(year),
      emulationTitle,
      rewardForm,
      level,
      decisionNo,
      decisionDate,
      achievementSummary
    };

    const updatedEmp: Employee = {
      ...emp,
      rewards: [...(emp.rewards || []), newReward]
    };

    if (onUpdateEmployee) {
      onUpdateEmployee(updatedEmp);
    }
    setShowAddModal(false);
  };

  // Start editing a reward
  const handleStartEdit = (r: any) => {
    setEditingReward(r);
    setEditEmployeeId(r.employeeId);
    setEditYear(r.year || new Date().getFullYear());
    setEditEmulationTitle(r.emulationTitle || '');
    setEditRewardForm(r.rewardForm || '');
    setEditLevel(r.level || 'Cấp Tỉnh');
    setEditDecisionNo(r.decisionNo === '—' ? '' : r.decisionNo);
    setEditDecisionDate(r.decisionDate || '');
    setEditAchievementSummary(r.achievementSummary || '');
    setShowEditModal(true);
  };

  // Submit edited reward
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReward) return;

    const oldEmp = employees.find(emp => emp.id === editingReward.employeeId);
    const newEmp = employees.find(emp => emp.id === editEmployeeId);

    if (!oldEmp || !newEmp) return;

    const updatedRewardItem: RewardItem = {
      id: editingReward.id || `RW-${Date.now()}`,
      year: Number(editYear),
      emulationTitle: editEmulationTitle,
      rewardForm: editRewardForm,
      level: editLevel,
      decisionNo: editDecisionNo,
      decisionDate: editDecisionDate,
      achievementSummary: editAchievementSummary
    };

    if (oldEmp.id === newEmp.id) {
      // Same employee - update matching reward in rewards array
      const updatedRewards = (oldEmp.rewards || []).map(r => {
        const matchId = editingReward.id && r.id === editingReward.id;
        const matchDecision = r.decisionNo === editingReward.decisionNo && r.rewardForm === editingReward.rewardForm;
        return (matchId || matchDecision) ? updatedRewardItem : r;
      });

      if (onUpdateEmployee) {
        onUpdateEmployee({
          ...oldEmp,
          rewards: updatedRewards
        });
      }
    } else {
      // Re-assign reward to a different employee
      const oldEmpRewards = (oldEmp.rewards || []).filter(r => {
        const matchId = editingReward.id && r.id === editingReward.id;
        const matchDecision = r.decisionNo === editingReward.decisionNo && r.rewardForm === editingReward.rewardForm;
        return !(matchId || matchDecision);
      });

      const newEmpRewards = [...(newEmp.rewards || []), updatedRewardItem];

      if (onUpdateEmployee) {
        onUpdateEmployee({ ...oldEmp, rewards: oldEmpRewards });
        onUpdateEmployee({ ...newEmp, rewards: newEmpRewards });
      }
    }

    setShowEditModal(false);
    setEditingReward(null);
  };

  // Delete reward
  const handleDeleteReward = (r: any) => {
    if (!window.confirm(`Bạn có chắc chắn muốn XÓA hồ sơ khen thưởng "${r.rewardForm}" của cán bộ ${r.employeeName}?`)) {
      return;
    }

    const emp = employees.find(e => e.id === r.employeeId);
    if (!emp) return;

    const updatedRewards = (emp.rewards || []).filter(item => {
      const matchId = r.id && item.id === r.id;
      const matchDecision = item.decisionNo === r.decisionNo && item.rewardForm === r.rewardForm;
      return !(matchId || matchDecision);
    });

    if (onUpdateEmployee) {
      onUpdateEmployee({
        ...emp,
        rewards: updatedRewards
      });
    }
  };

  // Unique years for filter
  const yearsList = Array.from(new Set(allRewards.map(r => Number(r.year)))).sort((a: number, b: number) => b - a);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            QUẢN LÝ THI ĐỦA, KHEN THƯỞNG CÁN BỘ & ĐƠN VỊ
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi danh hiệu thi đua, bằng khen, giấy khen của Ủy ban Trung ương MTTQ Việt Nam, Tỉnh ủy, UBND Tỉnh và Ủy ban MTTQ Tỉnh
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Xuất danh sách
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Thêm khen thưởng
          </button>
        </div>
      </div>

      {/* Summary KPI Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white p-4 rounded-2xl shadow-sm space-y-1">
          <div className="flex justify-between items-center text-amber-100 text-xs font-semibold">
            <span>Tổng lượt Khen thưởng</span>
            <Trophy className="w-5 h-5 opacity-80" />
          </div>
          <div className="text-2xl font-black">{allRewards.length}</div>
          <div className="text-[11px] text-amber-100/90">Lượt khen thưởng trong toàn cơ quan</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>Bằng khen Cấp Tỉnh/Trung ương</span>
            <Medal className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-2xl font-black text-sky-700 dark:text-sky-400">
            {allRewards.filter(r => r.rewardForm.toLowerCase().includes('bằng khen')).length}
          </div>
          <div className="text-[11px] text-slate-400">UBTƯ MTTQ VN & UBND Tỉnh</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>Chiến sĩ thi đua</span>
            <Star className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">
            {allRewards.filter(r => r.emulationTitle.toLowerCase().includes('chiến sĩ thi đua') || r.rewardForm.toLowerCase().includes('chiến sĩ thi đua')).length}
          </div>
          <div className="text-[11px] text-slate-400">Cấp Tỉnh & Cấp Cơ sở</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>Giấy khen & Khác</span>
            <FileText className="w-5 h-5 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-teal-600">
            {allRewards.filter(r => r.rewardForm.toLowerCase().includes('giấy khen') || r.emulationTitle.toLowerCase().includes('lao động tiên tiến')).length}
          </div>
          <div className="text-[11px] text-slate-400">Ban Thường trực & Cơ quan</div>
        </div>
      </div>

      {/* Search & Filter bar */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo Tên cán bộ, Danh hiệu, Số quyết định..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none"
          />
        </div>

        <select
          value={selectedForm}
          onChange={(e) => setSelectedForm(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none font-medium"
        >
          <option value="ALL">-- Tất cả Hình thức --</option>
          <option value="Bằng khen">Bằng khen</option>
          <option value="Chiến sĩ thi đua">Chiến sĩ thi đua</option>
          <option value="Lao động tiên tiến">Lao động tiên tiến</option>
          <option value="Giấy khen">Giấy khen</option>
        </select>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none font-medium"
        >
          <option value="ALL">-- Tất cả Các năm --</option>
          {yearsList.map(y => (
            <option key={y} value={String(y)}>Năm {y}</option>
          ))}
          {yearsList.length === 0 && (
            <>
              <option value="2026">Năm 2026</option>
              <option value="2025">Năm 2025</option>
              <option value="2024">Năm 2024</option>
            </>
          )}
        </select>
      </div>

      {/* Rewards Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b">
                <th className="p-3">Họ và tên Cán bộ</th>
                <th className="p-3">Chức vụ & Đơn vị</th>
                <th className="p-3">Năm</th>
                <th className="p-3">Danh hiệu thi đua</th>
                <th className="p-3">Hình thức khen thưởng</th>
                <th className="p-3">Cấp khen thưởng</th>
                <th className="p-3">Số Quyết định & Ngày ký</th>
                <th className="p-3">Nội dung / Thành tích</th>
                <th className="p-3 text-center min-w-[90px]">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRewards.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 italic">
                    Chưa có dữ liệu khen thưởng phù hợp.
                  </td>
                </tr>
              ) : (
                filteredRewards.map((r, idx) => (
                  <tr key={`${r.id}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                      {r.employeeName} ({r.employeeCode})
                    </td>
                    <td className="p-3 text-slate-600">
                      {r.position} • {r.departmentName}
                    </td>
                    <td className="p-3 font-bold text-slate-700 dark:text-slate-300">
                      {r.year}
                    </td>
                    <td className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">
                      {r.emulationTitle ? `★ ${r.emulationTitle}` : '—'}
                    </td>
                    <td className="p-3 font-bold text-amber-700 dark:text-amber-400">
                      {r.rewardForm}
                    </td>
                    <td className="p-3 text-slate-700 font-medium">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                        {r.level}
                      </span>
                    </td>
                    <td className="p-3 font-mono font-semibold text-slate-800 dark:text-slate-200">
                      <div>{r.decisionNo}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{formatDate(r.decisionDate)}</div>
                    </td>
                    <td className="p-3 text-slate-500 italic max-w-xs">
                      {r.achievementSummary || '—'}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleStartEdit(r)}
                          className="p-1.5 text-sky-600 hover:text-sky-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-lg transition"
                          title="Chỉnh sửa thông tin khen thưởng"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteReward(r)}
                          className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition"
                          title="Xóa hồ sơ khen thưởng này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Reward */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                THÊM HỒ SƠ KHEN THƯỞNG MỚI
              </h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Cán bộ khen thưởng (*)</label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                  required
                >
                  <option value="">-- Chọn cán bộ --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.code}) - {e.work?.departmentName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Năm khen thưởng (*)</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value) || new Date().getFullYear())}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Cấp khen thưởng (*)</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                  >
                    <option value="Cấp Tỉnh">Cấp Tỉnh</option>
                    <option value="Cấp Bộ / Ngành">Cấp Bộ / Ngành</option>
                    <option value="Cấp Trung ương">Cấp Trung ương</option>
                    <option value="Cấp Cơ quan">Cấp Cơ quan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Danh hiệu thi đua</label>
                <select
                  value={emulationTitle}
                  onChange={(e) => setEmulationTitle(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold text-emerald-700"
                >
                  <option value="Lao động tiên tiến">Lao động tiên tiến</option>
                  <option value="Chiến sĩ thi đua cấp Cơ sở">Chiến sĩ thi đua cấp Cơ sở</option>
                  <option value="Chiến sĩ thi đua cấp Tỉnh">Chiến sĩ thi đua cấp Tỉnh</option>
                  <option value="Chiến sĩ thi đua toàn quốc">Chiến sĩ thi đua toàn quốc</option>
                  <option value="Tập thể lao động xuất sắc">Tập thể lao động xuất sắc</option>
                  <option value="">Không có danh hiệu</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Hình thức khen thưởng (*)</label>
                <select
                  value={rewardForm}
                  onChange={(e) => setRewardForm(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold text-amber-700"
                  required
                >
                  <option value="Bằng khen của Chủ tịch Ủy ban nhân dân tỉnh">Bằng khen của Chủ tịch Ủy ban nhân dân tỉnh</option>
                  <option value="Bằng khen của Ủy ban Trung ương MTTQ Việt Nam">Bằng khen của Ủy ban Trung ương MTTQ Việt Nam</option>
                  <option value="Bằng khen của Thủ tướng Chính phủ">Bằng khen của Thủ tướng Chính phủ</option>
                  <option value="Giấy khen của Ban Thường trực Ủy ban MTTQ tỉnh">Giấy khen của Ban Thường trực Ủy ban MTTQ tỉnh</option>
                  <option value="Kỷ niệm chương Vì sự nghiệp Đại đoàn kết dân tộc">Kỷ niệm chương Vì sự nghiệp Đại đoàn kết dân tộc</option>
                  <option value="Huân chương Lao động hạng Ba">Huân chương Lao động hạng Ba</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Số Quyết định (*)</label>
                  <input
                    type="text"
                    value={decisionNo}
                    onChange={(e) => setDecisionNo(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Ngày ký quyết định</label>
                  <input
                    type="date"
                    value={decisionDate}
                    onChange={(e) => setDecisionDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Tóm tắt thành tích</label>
                <textarea
                  rows={2}
                  value={achievementSummary}
                  onChange={(e) => setAchievementSummary(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 font-semibold bg-slate-200 dark:bg-slate-700 rounded-xl">Hủy</button>
                <button type="submit" className="px-4 py-2 font-bold bg-amber-600 hover:bg-amber-500 text-white rounded-xl shadow">Lưu khen thưởng</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Reward */}
      {showEditModal && editingReward && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Pencil className="w-5 h-5 text-sky-600" />
                CẬP NHẬT HỒ SƠ KHEN THƯỞNG
              </h3>
              <button onClick={() => setShowEditModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Cán bộ khen thưởng (*)</label>
                <select
                  value={editEmployeeId}
                  onChange={(e) => setEditEmployeeId(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                  required
                >
                  <option value="">-- Chọn cán bộ --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.code}) - {e.work?.departmentName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Năm khen thưởng (*)</label>
                  <input
                    type="number"
                    value={editYear}
                    onChange={(e) => setEditYear(parseInt(e.target.value) || new Date().getFullYear())}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Cấp khen thưởng (*)</label>
                  <select
                    value={editLevel}
                    onChange={(e) => setEditLevel(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                  >
                    <option value="Cấp Tỉnh">Cấp Tỉnh</option>
                    <option value="Cấp Bộ / Ngành">Cấp Bộ / Ngành</option>
                    <option value="Cấp Trung ương">Cấp Trung ương</option>
                    <option value="Cấp Cơ quan">Cấp Cơ quan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Danh hiệu thi đua</label>
                <select
                  value={editEmulationTitle}
                  onChange={(e) => setEditEmulationTitle(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold text-emerald-700"
                >
                  <option value="Lao động tiên tiến">Lao động tiên tiến</option>
                  <option value="Chiến sĩ thi đua cấp Cơ sở">Chiến sĩ thi đua cấp Cơ sở</option>
                  <option value="Chiến sĩ thi đua cấp Tỉnh">Chiến sĩ thi đua cấp Tỉnh</option>
                  <option value="Chiến sĩ thi đua toàn quốc">Chiến sĩ thi đua toàn quốc</option>
                  <option value="Tập thể lao động xuất sắc">Tập thể lao động xuất sắc</option>
                  <option value="">Không có danh hiệu</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Hình thức khen thưởng (*)</label>
                <select
                  value={editRewardForm}
                  onChange={(e) => setEditRewardForm(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold text-amber-700"
                  required
                >
                  <option value="Bằng khen của Chủ tịch Ủy ban nhân dân tỉnh">Bằng khen của Chủ tịch Ủy ban nhân dân tỉnh</option>
                  <option value="Bằng khen của Ủy ban Trung ương MTTQ Việt Nam">Bằng khen của Ủy ban Trung ương MTTQ Việt Nam</option>
                  <option value="Bằng khen của Thủ tướng Chính phủ">Bằng khen của Thủ tướng Chính phủ</option>
                  <option value="Giấy khen của Ban Thường trực Ủy ban MTTQ tỉnh">Giấy khen của Ban Thường trực Ủy ban MTTQ tỉnh</option>
                  <option value="Kỷ niệm chương Vì sự nghiệp Đại đoàn kết dân tộc">Kỷ niệm chương Vì sự nghiệp Đại đoàn kết dân tộc</option>
                  <option value="Huân chương Lao động hạng Ba">Huân chương Lao động hạng Ba</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Số Quyết định (*)</label>
                  <input
                    type="text"
                    value={editDecisionNo}
                    onChange={(e) => setEditDecisionNo(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Ngày ký quyết định</label>
                  <input
                    type="date"
                    value={editDecisionDate}
                    onChange={(e) => setEditDecisionDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Tóm tắt thành tích</label>
                <textarea
                  rows={2}
                  value={editAchievementSummary}
                  onChange={(e) => setEditAchievementSummary(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 font-semibold bg-slate-200 dark:bg-slate-700 rounded-xl">Hủy</button>
                <button type="submit" className="px-4 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow">Lưu cập nhật</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

