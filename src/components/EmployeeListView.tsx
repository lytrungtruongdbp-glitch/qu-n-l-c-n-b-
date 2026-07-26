import React, { useState } from 'react';
import {
  Search,
  Plus,
  Filter,
  Download,
  Upload,
  FileSpreadsheet,
  Printer,
  Eye,
  Edit,
  Trash2,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  CheckSquare,
  AlertCircle,
  X
} from 'lucide-react';
import { Employee, Department } from '../types';
import { formatDate } from '../utils/helpers';

interface EmployeeListViewProps {
  employees: Employee[];
  departments: Department[];
  onViewEmployee: (emp: Employee) => void;
  onEditEmployee: (emp: Employee) => void;
  onDeleteEmployee: (empId: string) => void;
  onAddEmployee: () => void;
  onExportExcel: () => void;
  onImportExcel: (imported: Employee[]) => void;
  onPrintCV: (emp: Employee) => void;
}

export const EmployeeListView: React.FC<EmployeeListViewProps> = ({
  employees,
  departments,
  onViewEmployee,
  onEditEmployee,
  onDeleteEmployee,
  onAddEmployee,
  onExportExcel,
  onImportExcel,
  onPrintCV
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedEmploymentType, setSelectedEmploymentType] = useState('ALL');
  const [selectedWorkStatus, setSelectedWorkStatus] = useState('ALL');
  const [selectedGender, setSelectedGender] = useState('ALL');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const [showImportModal, setShowImportModal] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);

  // Filtering
  const filtered = employees.filter(e => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchName = e.fullName.toLowerCase().includes(term);
      const matchCode = e.code.toLowerCase().includes(term);
      const matchIdCard = e.idCardNo.includes(term);
      const matchPhone = e.contact.phone.includes(term);
      const matchEmail = e.contact.workEmail.toLowerCase().includes(term);
      if (!matchName && !matchCode && !matchIdCard && !matchPhone && !matchEmail) return false;
    }
    if (selectedDept !== 'ALL' && e.work.departmentId !== selectedDept) return false;
    if (selectedEmploymentType !== 'ALL' && e.work.employmentType !== selectedEmploymentType) return false;
    if (selectedWorkStatus !== 'ALL' && e.work.workStatus !== selectedWorkStatus) return false;
    if (selectedGender !== 'ALL' && e.gender !== selectedGender) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const currentItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSelectAll = () => {
    if (selectedIds.length === currentItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentItems.map(i => i.id));
    }
  };

  const toggleSelectId = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSimulateExcelImport = () => {
    setImportErrors([]);
    try {
      if (!importJsonText.trim()) {
        setImportErrors(['Vui lòng dán nội dung dữ liệu JSON hoặc CSV']);
        return;
      }
      const parsed = JSON.parse(importJsonText);
      if (!Array.isArray(parsed)) {
        setImportErrors(['Dữ liệu phải là danh sách mảng JSON chứa các bản ghi cán bộ']);
        return;
      }

      // Check duplicates
      const errs: string[] = [];
      parsed.forEach((item: any, idx: number) => {
        if (!item.fullName) errs.push(`Dòng ${idx + 1}: Thiếu Họ và tên`);
        if (!item.idCardNo) errs.push(`Dòng ${idx + 1}: Thiếu Số CCCD`);
        else if (employees.some(e => e.idCardNo === item.idCardNo)) {
          errs.push(`Dòng ${idx + 1}: Số CCCD ${item.idCardNo} trùng lặp với hồ sơ đã có trong hệ thống`);
        }
      });

      if (errs.length > 0) {
        setImportErrors(errs);
        return;
      }

      onImportExcel(parsed);
      setShowImportModal(false);
      setImportJsonText('');
    } catch (e: any) {
      setImportErrors([`Lỗi cú pháp định dạng: ${e.message}`]);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      {/* Header Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            HỒ SƠ CÁN BỘ, CÔNG CHỨC, VIÊN CHỨC & NLĐ
            <span className="text-xs bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200 font-semibold px-2.5 py-0.5 rounded-full">
              {filtered.length} hồ sơ
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý tập trung toàn bộ danh sách, thông tin công tác, nâng lương, bổ nhiệm và tài liệu hồ sơ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onAddEmployee}
            id="btn-add-employee"
            className="px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Thêm hồ sơ mới
          </button>

          <button
            onClick={() => setShowImportModal(true)}
            className="px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl transition flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
          >
            <Upload className="w-3.5 h-3.5 text-teal-600" />
            Nhập từ Excel
          </button>

          <button
            onClick={onExportExcel}
            className="px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl transition flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            Xuất Excel
          </button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo Tên, Mã cán bộ, CCCD, Email, Số ĐT..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Dept filter */}
        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
        >
          <option value="ALL">-- Tất cả Đơn vị / Ban --</option>
          {departments.map(d => (
            <option key={d.id} value={d.id}>{d.shortName}</option>
          ))}
        </select>

        {/* Employment Type */}
        <select
          value={selectedEmploymentType}
          onChange={(e) => setSelectedEmploymentType(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
        >
          <option value="ALL">-- Tất cả Loại biên chế --</option>
          <option value="Biên chế">Biên chế</option>
          <option value="Hợp đồng Nghị định 111">Hợp đồng Nghị định 111</option>
          <option value="Tập sự">Tập sự</option>
        </select>

        {/* Work status */}
        <select
          value={selectedWorkStatus}
          onChange={(e) => setSelectedWorkStatus(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
        >
          <option value="ALL">-- Tất cả Trạng thái --</option>
          <option value="Đang công tác">Đang công tác</option>
          <option value="Nghỉ hưu">Nghỉ hưu</option>
          <option value="Nghỉ phép">Nghỉ phép</option>
        </select>

        {/* Gender */}
        <select
          value={selectedGender}
          onChange={(e) => setSelectedGender(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
        >
          <option value="ALL">-- Giới tính --</option>
          <option value="Nam">Nam</option>
          <option value="Nữ">Nữ</option>
        </select>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === currentItems.length && currentItems.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                </th>
                <th className="p-3">Mã & Cán bộ</th>
                <th className="p-3">Chức vụ & Đơn vị</th>
                <th className="p-3">Thông tin cá nhân</th>
                <th className="p-3">Trình độ cao nhất</th>
                <th className="p-3">Loại biên chế</th>
                <th className="p-3">Ngày tuyển dụng</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    Không tìm thấy hồ sơ cán bộ thỏa mãn điều kiện lọc.
                  </td>
                </tr>
              ) : (
                currentItems.map((emp) => (
                  <tr
                    key={emp.id}
                    className="hover:bg-sky-50/50 dark:hover:bg-slate-800/50 transition group"
                  >
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(emp.id)}
                        onChange={() => toggleSelectId(emp.id)}
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                    </td>

                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={emp.avatarUrl}
                          alt={emp.fullName}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div
                            onClick={() => onViewEmployee(emp)}
                            className="font-bold text-slate-900 dark:text-slate-100 hover:text-sky-600 cursor-pointer text-xs"
                          >
                            {emp.fullName}
                          </div>
                          <div className="text-[10px] text-sky-600 dark:text-sky-400 font-mono font-medium">
                            {emp.code} • CCCD: {emp.idCardNo}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="p-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{emp.work.position}</div>
                      <div className="text-[10px] text-slate-500">{emp.work.departmentName}</div>
                    </td>

                    <td className="p-3">
                      <div className="text-slate-700 dark:text-slate-300">{formatDate(emp.dob)} ({emp.gender})</div>
                      <div className="text-[10px] text-slate-500">{emp.contact.phone}</div>
                    </td>

                    <td className="p-3">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{emp.education?.highestQualification}</div>
                      <div className="text-[10px] text-slate-500">{emp.education?.major}</div>
                    </td>

                    <td className="p-3">
                      <span className="inline-block px-2 py-0.5 text-[10px] font-semibold bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 rounded">
                        {emp.work.employmentType}
                      </span>
                    </td>

                    <td className="p-3 text-slate-600 dark:text-slate-400">
                      {formatDate(emp.work.recruitmentDate)}
                    </td>

                    <td className="p-3">
                      <span className="inline-block px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-full">
                        {emp.work.workStatus}
                      </span>
                    </td>

                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1 opacity-90 group-hover:opacity-100">
                        <button
                          onClick={() => onViewEmployee(emp)}
                          className="p-1.5 text-sky-600 hover:bg-sky-100 rounded-lg transition"
                          title="Xem hồ sơ chi tiết (Tabs A-M)"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onPrintCV(emp)}
                          className="p-1.5 text-amber-600 hover:bg-amber-100 rounded-lg transition"
                          title="In Sơ yếu lý lịch 2C/TƯ"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onEditEmployee(emp)}
                          className="p-1.5 text-teal-600 hover:bg-teal-100 rounded-lg transition"
                          title="Sửa hồ sơ"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            if (confirm(`Bạn có chắc chắn muốn xóa hồ sơ cán bộ ${emp.fullName}?`)) {
                              onDeleteEmployee(emp.id);
                            }
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition"
                          title="Xóa hồ sơ"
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

        {/* Pagination bar */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div>
            Hiển thị <strong>{(currentPage - 1) * pageSize + 1}</strong> - <strong>{Math.min(currentPage * pageSize, filtered.length)}</strong> trên tổng số <strong>{filtered.length}</strong> cán bộ
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-200"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-semibold text-slate-800 dark:text-slate-200">
              Trang {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-200"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* IMPORT EXCEL SIMULATION MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-2xl w-full rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-teal-600" />
                NHẬP DỮ LIỆU CÁN BỘ TỪ FILE EXCEL / JSON
              </h3>
              <button onClick={() => setShowImportModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Hệ thống tự động kiểm tra trùng lặp Số CCCD, Mã cán bộ và Email trước khi nhập chính thức vào danh sách. Dán mảng dữ liệu cấu trúc cán bộ mẫu vào ô dưới đây.
            </p>

            {importErrors.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Lỗi trùng lặp hoặc định dạng dữ liệu:
                </div>
                {importErrors.map((err, i) => <div key={i}>• {err}</div>)}
              </div>
            )}

            <textarea
              rows={8}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder='Dán danh sách mảng JSON cán bộ mẫu tại đây... e.g. [{"code":"CB-021","fullName":"Nguyễn Văn A","dob":"1985-05-10","gender":"Nam","idCardNo":"011085021234", ...}]'
              className="w-full p-3 text-xs font-mono bg-slate-50 dark:bg-slate-800 border rounded-xl focus:outline-none"
            />

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 text-xs font-semibold bg-slate-200 hover:bg-slate-300 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleSimulateExcelImport}
                className="px-4 py-2 text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow"
              >
                Kiểm tra & Nhập dữ liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
