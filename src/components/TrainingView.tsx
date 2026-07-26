import React, { useState } from 'react';
import { GraduationCap, Plus, Search, Filter, Download, BookOpen, Award, CheckCircle, X } from 'lucide-react';
import { Employee } from '../types';
import { formatDate, downloadCSV } from '../utils/helpers';

interface TrainingViewProps {
  employees: Employee[];
  onUpdateEmployee?: (emp: Employee) => void;
}

export const TrainingView: React.FC<TrainingViewProps> = ({ employees, onUpdateEmployee }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [employeeId, setEmployeeId] = useState('');
  const [courseName, setCourseName] = useState('Lớp bồi dưỡng Cao cấp Lý luận chính trị');
  const [trainingInstitution, setTrainingInstitution] = useState('Học viện Chính trị Quốc gia Hồ Chí Minh');
  const [startDate, setStartDate] = useState('2025-09-01');
  const [endDate, setEndDate] = useState('2026-06-30');
  const [formOfTraining, setFormOfTraining] = useState('Tập trung');
  const [degreeReceived, setDegreeReceived] = useState('Bằng Cao cấp Lý luận chính trị');

  // Extract all training items from employees
  const allTrainings = employees.flatMap(emp =>
    (emp.training || []).map(t => ({
      ...t,
      employeeId: emp.id,
      employeeCode: emp.code,
      employeeName: emp.fullName,
      departmentName: emp.work.departmentName,
      position: emp.work.position
    }))
  );

  const filteredTrainings = allTrainings.filter(t => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      if (!t.employeeName.toLowerCase().includes(term) && !t.courseName.toLowerCase().includes(term) && !t.trainingInstitution.toLowerCase().includes(term)) {
        return false;
      }
    }
    if (selectedType !== 'ALL' && !t.courseName.toLowerCase().includes(selectedType.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleExportCSV = () => {
    const rows = [
      ['STT', 'Mã CB', 'Họ và tên', 'Đơn vị', 'Tên khóa đào tạo/bồi dưỡng', 'Cơ sở đào tạo', 'Hình thức', 'Thời gian (Từ - Đến)', 'Văn bằng / Chứng chỉ'],
      ...filteredTrainings.map((t, idx) => [
        String(idx + 1),
        t.employeeCode,
        t.employeeName,
        t.departmentName,
        t.courseName,
        t.trainingInstitution,
        t.formOfTraining || 'Tập trung',
        `${formatDate(t.startDate)} - ${formatDate(t.endDate)}`,
        t.degreeReceived || ''
      ])
    ];
    downloadCSV(`Danh_sach_dao_tao_MTTQ_DienBien_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === employeeId);
    if (!emp) return;

    const newTraining = {
      id: `train-${Date.now()}`,
      courseName,
      trainingInstitution,
      startDate,
      endDate,
      formOfTraining,
      degreeReceived
    };

    const updatedEmp: Employee = {
      ...emp,
      training: [...(emp.training || []), newTraining]
    };

    if (onUpdateEmployee) {
      onUpdateEmployee(updatedEmp);
    }
    setShowAddModal(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-sky-600" />
            QUẢN LÝ ĐÀO TẠO, BỒI DƯỠNG LÝ LUẬN & CHUYÊN MÔN
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi quá trình cử cán bộ đi học Cao cấp/Trung cấp Lý luận chính trị, Quản lý nhà nước, Chuyên môn nghiệp vụ Mặt trận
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
            <Plus className="w-4 h-4" /> Thêm khóa đào tạo
          </button>
        </div>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-sky-600 to-sky-700 text-white p-4 rounded-2xl shadow-sm space-y-1">
          <div className="flex justify-between items-center text-sky-100 text-xs font-semibold">
            <span>Tổng lượt Đào tạo, Bồi dưỡng</span>
            <BookOpen className="w-5 h-5 opacity-80" />
          </div>
          <div className="text-2xl font-black">{allTrainings.length}</div>
          <div className="text-[11px] text-sky-100/90">Lượt cán bộ tham gia các lớp học</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>Lý luận chính trị (Cao cấp / Trung cấp)</span>
            <Award className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-indigo-600">
            {allTrainings.filter(t => t.courseName.toLowerCase().includes('lý luận') || t.courseName.toLowerCase().includes('chính trị')).length}
          </div>
          <div className="text-[11px] text-slate-400">Học viện Cử chính trị & Trường chính trị Tỉnh</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-500 text-xs font-semibold">
            <span>Bồi dưỡng Chuyên môn / QLNN</span>
            <CheckCircle className="w-5 h-5 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-teal-600">
            {allTrainings.filter(t => !t.courseName.toLowerCase().includes('lý luận') && !t.courseName.toLowerCase().includes('chính trị')).length}
          </div>
          <div className="text-[11px] text-slate-400">Nghiệp vụ Mặt trận, CNTT & Ngoại ngữ</div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo Tên cán bộ, Tên lớp học, Cơ sở đào tạo..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none"
          />
        </div>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none font-medium"
        >
          <option value="ALL">-- Tất cả Loại khóa học --</option>
          <option value="Lý luận">Lý luận chính trị</option>
          <option value="Quản lý">Quản lý nhà nước</option>
          <option value="Chuyên môn">Chuyên môn / Mặt trận</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b">
                <th className="p-3">Họ và tên Cán bộ</th>
                <th className="p-3">Chức vụ & Đơn vị</th>
                <th className="p-3">Tên Lớp / Khóa bồi dưỡng</th>
                <th className="p-3">Cơ sở đào tạo</th>
                <th className="p-3">Hình thức</th>
                <th className="p-3">Thời gian (Từ — Đến)</th>
                <th className="p-3">Văn bằng / Chứng chỉ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTrainings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                    Chưa có dữ liệu đào tạo bồi dưỡng phù hợp.
                  </td>
                </tr>
              ) : (
                filteredTrainings.map((t, idx) => (
                  <tr key={`${t.id}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">{t.employeeName} ({t.employeeCode})</td>
                    <td className="p-3 text-slate-600">{t.position} • {t.departmentName}</td>
                    <td className="p-3 font-bold text-sky-700 dark:text-sky-400">{t.courseName}</td>
                    <td className="p-3 font-medium text-slate-800">{t.trainingInstitution}</td>
                    <td className="p-3 text-slate-600">{t.formOfTraining || 'Tập trung'}</td>
                    <td className="p-3 font-medium text-slate-700">
                      {formatDate(t.startDate)} — {formatDate(t.endDate)}
                    </td>
                    <td className="p-3 font-semibold text-teal-700 dark:text-teal-400">{t.degreeReceived || 'Chứng chỉ hoàn thành'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Training */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-sky-600" />
                THÊM KHÓA ĐÀO TẠO, BỒI DƯỠNG
              </h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Cán bộ tham gia (*)</label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                  required
                >
                  <option value="">-- Chọn cán bộ --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.code}) - {e.work.departmentName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Tên Khóa đào tạo / Bồi dưỡng (*)</label>
                <input
                  type="text"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold text-sky-700"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Cơ sở đào tạo / Tổ chức (*)</label>
                <input
                  type="text"
                  value={trainingInstitution}
                  onChange={(e) => setTrainingInstitution(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Ngày bắt đầu</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Ngày kết thúc</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Hình thức</label>
                  <select
                    value={formOfTraining}
                    onChange={(e) => setFormOfTraining(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="Tập trung">Tập trung</option>
                    <option value="Vừa học vừa làm">Vừa học vừa làm</option>
                    <option value="Bán tập trung">Bán tập trung</option>
                    <option value="Trực tuyến">Trực tuyến</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Văn bằng / Chứng chỉ</label>
                  <input
                    type="text"
                    value={degreeReceived}
                    onChange={(e) => setDegreeReceived(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 font-semibold bg-slate-200 dark:bg-slate-700 rounded-xl">Hủy</button>
                <button type="submit" className="px-4 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow">Lưu đào tạo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
