import React, { useState } from 'react';
import { Star, Plus, Award, Search, Download, X, Calendar, CheckCircle, BarChart2, Pencil, Trash2 } from 'lucide-react';
import { EmployeeEvaluation, Employee } from '../types';
import { downloadCSV, formatDate } from '../utils/helpers';

interface EvaluationsViewProps {
  evaluations: EmployeeEvaluation[];
  employees: Employee[];
  onCreateEvaluation: (ev: Partial<EmployeeEvaluation>) => void;
  onUpdateEvaluation?: (id: string, ev: Partial<EmployeeEvaluation>) => void;
  onDeleteEvaluation?: (id: string) => void;
}

export const EvaluationsView: React.FC<EvaluationsViewProps> = ({
  evaluations,
  employees,
  onCreateEvaluation,
  onUpdateEvaluation,
  onDeleteEvaluation
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingEv, setEditingEv] = useState<EmployeeEvaluation | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedPeriod, setSelectedPeriod] = useState('ALL');
  const [selectedClassification, setSelectedClassification] = useState('ALL');

  // Form state
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [period, setPeriod] = useState<'Quý I' | 'Quý II' | 'Quý III' | 'Quý IV' | 'Cả năm'>('Quý I');
  const [employeeId, setEmployeeId] = useState('');
  const [score, setScore] = useState<number>(95);
  const [selfRating, setSelfRating] = useState<string>('Hoàn thành tốt nhiệm vụ');
  const [finalClassification, setFinalClassification] = useState<'Hoàn thành xuất sắc nhiệm vụ' | 'Hoàn thành tốt nhiệm vụ' | 'Hoàn thành nhiệm vụ' | 'Không hoàn thành nhiệm vụ'>('Hoàn thành tốt nhiệm vụ');
  const [notes, setNotes] = useState('');
  const [evaluatedBy, setEvaluatedBy] = useState('Hội đồng Đánh giá Xếp loại CBCC MTTQ Tỉnh');

  // Open modal for new
  const handleOpenCreateModal = () => {
    setEditingEv(null);
    setYear(new Date().getFullYear());
    setPeriod('Quý I');
    setEmployeeId('');
    setScore(95);
    setSelfRating('Hoàn thành tốt nhiệm vụ');
    setFinalClassification('Hoàn thành tốt nhiệm vụ');
    setNotes('');
    setEvaluatedBy('Hội đồng Đánh giá Xếp loại CBCC MTTQ Tỉnh');
    setShowModal(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (ev: EmployeeEvaluation) => {
    setEditingEv(ev);
    setYear(ev.year || new Date().getFullYear());
    setPeriod((ev.period as any) || 'Quý I');
    setEmployeeId(ev.employeeId || '');
    setScore(ev.score || 95);
    setSelfRating(ev.selfRating || 'Hoàn thành tốt nhiệm vụ');
    setFinalClassification((ev.finalClassification || ev.finalRating || 'Hoàn thành tốt nhiệm vụ') as any);
    setNotes(ev.notes || ev.deptHeadOpinion || '');
    setEvaluatedBy(ev.evaluatedBy || 'Hội đồng Đánh giá Xếp loại CBCC MTTQ Tỉnh');
    setShowModal(true);
  };

  const handleDelete = (ev: EmployeeEvaluation) => {
    if (!onDeleteEvaluation) return;
    if (window.confirm(`Bạn có chắc chắn muốn xóa phiếu đánh giá của cán bộ ${ev.employeeName} (${ev.period ? `${ev.period}/${ev.year}` : ev.year})?`)) {
      onDeleteEvaluation(ev.id);
    }
  };

  // Filtered list
  const filteredEvaluations = evaluations.filter(ev => {
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase().trim();
      const matchName = ev.employeeName?.toLowerCase().includes(term);
      const matchCode = ev.employeeCode?.toLowerCase().includes(term);
      const matchDept = ev.departmentName?.toLowerCase().includes(term);
      if (!matchName && !matchCode && !matchDept) return false;
    }

    if (selectedYear !== 'ALL' && String(ev.year) !== selectedYear) {
      return false;
    }

    if (selectedPeriod !== 'ALL') {
      const p = ev.period || 'Cả năm';
      if (p !== selectedPeriod) return false;
    }

    if (selectedClassification !== 'ALL') {
      const fc = ev.finalClassification || ev.finalRating;
      if (fc !== selectedClassification) return false;
    }

    return true;
  });

  // Unique years for filter
  const yearsList = Array.from(new Set(evaluations.map(e => Number(e.year)))).sort((a: number, b: number) => b - a);

  // Stats
  const totalCount = filteredEvaluations.length;
  const excellentCount = filteredEvaluations.filter(e => (e.finalClassification || e.finalRating) === 'Hoàn thành xuất sắc nhiệm vụ').length;
  const goodCount = filteredEvaluations.filter(e => (e.finalClassification || e.finalRating) === 'Hoàn thành tốt nhiệm vụ').length;
  const avgScore = totalCount > 0
    ? Math.round((filteredEvaluations.reduce((sum, e) => sum + (e.score || 90), 0) / totalCount) * 10) / 10
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === employeeId);
    if (!emp) return;

    const payload: Partial<EmployeeEvaluation> = {
      year: Number(year),
      period,
      employeeId: emp.id,
      employeeCode: emp.code,
      employeeName: emp.fullName,
      departmentName: emp.work?.departmentName || '—',
      position: emp.work?.position || '—',
      selfRating,
      finalClassification,
      finalRating: finalClassification,
      score: Number(score),
      deptHeadOpinion: notes,
      notes,
      evaluatedBy,
      approvedDate: editingEv?.approvedDate || new Date().toISOString().substring(0, 10)
    };

    if (editingEv && onUpdateEvaluation) {
      onUpdateEvaluation(editingEv.id, payload);
    } else {
      onCreateEvaluation(payload);
    }

    setShowModal(false);
    setEditingEv(null);
  };

  const handleExportCSV = () => {
    const rows = [
      ['STT', 'Mã CB', 'Họ và tên cán bộ', 'Đơn vị', 'Kỳ đánh giá', 'Năm', 'Điểm chấm', 'Tự đánh giá', 'Xếp loại chính thức', 'Ghi chú', 'Ngày phê duyệt'],
      ...filteredEvaluations.map((ev, idx) => [
        String(idx + 1),
        ev.employeeCode || '—',
        ev.employeeName,
        ev.departmentName,
        ev.period || 'Cả năm',
        String(ev.year),
        String(ev.score || '—'),
        ev.selfRating || '—',
        ev.finalClassification || ev.finalRating || '—',
        ev.notes || ev.deptHeadOpinion || '—',
        formatDate(ev.approvedDate)
      ])
    ];
    downloadCSV(`Danh_sach_danh_gia_can_bo_theo_qui_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            ĐÁNH GIÁ, XẾP LOẠI CHẤT LƯỢNG CÁN BỘ THEO QUÝ & NĂM
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Thực hiện chấm điểm tự đánh giá, theo dõi công tác định kỳ theo Quý (Quý I, II, III, IV) và tổng kết hàng năm
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Xuất Excel
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Tạo phiếu đánh giá Quý/Năm
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>TỔNG SỐ PHIẾU</span>
            <Calendar className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-2xl font-black text-slate-800 dark:text-slate-100">{totalCount}</div>
          <div className="text-[11px] text-slate-400">Phiếu đánh giá hiển thị</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>XUẤT SẮC</span>
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{excellentCount}</div>
          <div className="text-[11px] text-amber-700/80 font-medium">
            {totalCount > 0 ? `${Math.round((excellentCount / totalCount) * 100)}% tổng số phiếu` : '0%'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>HOÀN THÀNH TỐT</span>
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">{goodCount}</div>
          <div className="text-[11px] text-emerald-700/80 font-medium">
            {totalCount > 0 ? `${Math.round((goodCount / totalCount) * 100)}% tổng số phiếu` : '0%'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>ĐIỂM TRUNG BÌNH</span>
            <BarChart2 className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-indigo-600">{avgScore} <span className="text-xs text-slate-400 font-normal">/100</span></div>
          <div className="text-[11px] text-slate-400">Chấm điểm tự đánh giá quý</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên cán bộ, mã CB, phòng ban..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Quarter Filter */}
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sky-700 dark:text-sky-400 focus:outline-none"
        >
          <option value="ALL">-- Tất cả Kỳ đánh giá (Quý/Năm) --</option>
          <option value="Quý I">Quý I</option>
          <option value="Quý II">Quý II</option>
          <option value="Quý III">Quý III</option>
          <option value="Quý IV">Quý IV</option>
          <option value="Cả năm">Đánh giá Cả năm</option>
        </select>

        {/* Year Filter */}
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
        >
          <option value="ALL">-- Tất cả Các năm --</option>
          {yearsList.map(y => (
            <option key={y} value={String(y)}>Năm {y}</option>
          ))}
          {yearsList.length === 0 && (
            <>
              <option value="2026">Năm 2026</option>
              <option value="2025">Năm 2025</option>
            </>
          )}
        </select>

        {/* Classification Filter */}
        <select
          value={selectedClassification}
          onChange={(e) => setSelectedClassification(e.target.value)}
          className="px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
        >
          <option value="ALL">-- Tất cả Xếp loại --</option>
          <option value="Hoàn thành xuất sắc nhiệm vụ">Hoàn thành xuất sắc nhiệm vụ</option>
          <option value="Hoàn thành tốt nhiệm vụ">Hoàn thành tốt nhiệm vụ</option>
          <option value="Hoàn thành nhiệm vụ">Hoàn thành nhiệm vụ</option>
          <option value="Không hoàn thành nhiệm vụ">Không hoàn thành nhiệm vụ</option>
        </select>
      </div>

      {/* Evaluations Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                <th className="p-3">Kỳ đánh giá</th>
                <th className="p-3">Họ và tên cán bộ</th>
                <th className="p-3">Đơn vị công tác</th>
                <th className="p-3 text-center">Điểm số</th>
                <th className="p-3">Cá nhân tự xếp loại</th>
                <th className="p-3">Kết quả Xếp loại chính thức</th>
                <th className="p-3">Nhận xét / Tóm tắt kết quả</th>
                <th className="p-3">Ngày duyệt</th>
                <th className="p-3 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredEvaluations.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 italic">
                    Chưa có dữ liệu phiếu đánh giá cán bộ phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredEvaluations.map((ev, idx) => {
                  const rating = ev.finalClassification || ev.finalRating || 'Hoàn thành tốt nhiệm vụ';
                  const periodText = ev.period ? `${ev.period}/${ev.year}` : `Cả năm/${ev.year}`;

                  return (
                    <tr key={ev.id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-extrabold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 rounded-lg">
                          {periodText}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                        <div>{ev.employeeName}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{ev.employeeCode ? `Mã CB: ${ev.employeeCode}` : ''}</div>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">
                        {ev.departmentName}
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-indigo-600 dark:text-indigo-400">
                        {ev.score ? `${ev.score}/100` : '—'}
                      </td>
                      <td className="p-3 text-slate-500 italic">
                        {ev.selfRating || '—'}
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-extrabold rounded-full ${
                          rating === 'Hoàn thành xuất sắc nhiệm vụ'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950 dark:text-amber-200'
                            : rating === 'Hoàn thành tốt nhiệm vụ'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200'
                            : rating === 'Hoàn thành nhiệm vụ'
                            ? 'bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-950 dark:text-blue-200'
                            : 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-950 dark:text-rose-200'
                        }`}>
                          ★ {rating}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400 max-w-xs truncate" title={ev.notes || ev.deptHeadOpinion || ''}>
                        {ev.notes || ev.deptHeadOpinion || '—'}
                      </td>
                      <td className="p-3 text-slate-500 whitespace-nowrap">
                        {formatDate(ev.approvedDate)}
                      </td>
                      <td className="p-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(ev)}
                            title="Chỉnh sửa phiếu đánh giá"
                            className="p-1.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 rounded-lg transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {onDeleteEvaluation && (
                            <button
                              onClick={() => handleDelete(ev)}
                              title="Xóa phiếu đánh giá"
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal create / edit evaluation */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                {editingEv ? 'CẬP NHẬT PHIẾU ĐÁNH GIÁ CÁN BỘ' : 'PHIẾU ĐÁNH GIÁ CÁN BỘ THEO QUÝ / NĂM'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Năm đánh giá (*)</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value) || new Date().getFullYear())}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Kỳ đánh giá (*)</label>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as any)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold text-sky-700 dark:text-sky-400"
                    required
                  >
                    <option value="Quý I">Quý I</option>
                    <option value="Quý II">Quý II</option>
                    <option value="Quý III">Quý III</option>
                    <option value="Quý IV">Quý IV</option>
                    <option value="Cả năm">Đánh giá Cả năm</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Cán bộ được đánh giá (*)</label>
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
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Điểm chấm tự đánh giá (0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={score}
                    onChange={(e) => setScore(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold text-indigo-600"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Cá nhân tự xếp loại</label>
                  <select
                    value={selfRating}
                    onChange={(e) => setSelfRating(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="Hoàn thành xuất sắc nhiệm vụ">Hoàn thành xuất sắc nhiệm vụ</option>
                    <option value="Hoàn thành tốt nhiệm vụ">Hoàn thành tốt nhiệm vụ</option>
                    <option value="Hoàn thành nhiệm vụ">Hoàn thành nhiệm vụ</option>
                    <option value="Không hoàn thành nhiệm vụ">Không hoàn thành nhiệm vụ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Hội đồng / Lãnh đạo xếp loại chính thức (*)</label>
                <select
                  value={finalClassification}
                  onChange={(e) => setFinalClassification(e.target.value as any)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-extrabold text-sky-700 dark:text-sky-400"
                  required
                >
                  <option value="Hoàn thành xuất sắc nhiệm vụ">Hoàn thành xuất sắc nhiệm vụ</option>
                  <option value="Hoàn thành tốt nhiệm vụ">Hoàn thành tốt nhiệm vụ</option>
                  <option value="Hoàn thành nhiệm vụ">Hoàn thành nhiệm vụ</option>
                  <option value="Không hoàn thành nhiệm vụ">Không hoàn thành nhiệm vụ</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Hội đồng đánh giá</label>
                <input
                  type="text"
                  value={evaluatedBy}
                  onChange={(e) => setEvaluatedBy(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Nhận xét công tác & Ghi chú quý</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tóm tắt nhiệm vụ trọng tâm đã thực hiện trong quý..."
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 font-semibold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow"
                >
                  {editingEv ? 'Cập nhật phiếu đánh giá' : 'Lưu phiếu đánh giá'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
