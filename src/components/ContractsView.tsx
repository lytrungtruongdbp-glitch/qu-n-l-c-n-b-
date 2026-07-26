import React, { useState } from 'react';
import { FileText, Plus, AlertCircle, CheckCircle, Clock, Search, Save, X, Download, Pencil, Trash2 } from 'lucide-react';
import { EmploymentContract, Employee } from '../types';
import { formatDate, downloadCSV } from '../utils/helpers';

interface ContractsViewProps {
  contracts: EmploymentContract[];
  employees: Employee[];
  onCreateContract: (contract: Partial<EmploymentContract>) => void;
  onUpdateContract?: (id: string, contract: Partial<EmploymentContract>) => void;
  onDeleteContract?: (id: string) => void;
}

export const ContractsView: React.FC<ContractsViewProps> = ({
  contracts,
  employees,
  onCreateContract,
  onUpdateContract,
  onDeleteContract
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // Edit Contract state
  const [editingContract, setEditingContract] = useState<EmploymentContract | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [employeeId, setEmployeeId] = useState('');
  const [contractNo, setContractNo] = useState(`HĐ111-2026/${Math.floor(Math.random()*90)+10}`);
  const [contractType, setContractType] = useState('Hợp đồng Nghị định 111/2022/NĐ-CP');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [salaryGrade, setSalaryGrade] = useState(1);
  const [salaryCoeff, setSalaryCoeff] = useState(2.34);

  // Edit form state
  const [editEmployeeId, setEditEmployeeId] = useState('');
  const [editContractNo, setEditContractNo] = useState('');
  const [editContractType, setEditContractType] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editSalaryGrade, setEditSalaryGrade] = useState(1);
  const [editSalaryCoeff, setEditSalaryCoeff] = useState(2.34);
  const [editStatus, setEditStatus] = useState<'ĐANG_HIỆU_LỰC' | 'SẮP_HẾT_HẠN' | 'ĐÃ_THANH_LÝ'>('ĐANG_HIỆU_LỰC');

  const filtered = contracts.filter(c => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      if (!c.contractNo.toLowerCase().includes(term) && !c.employeeName.toLowerCase().includes(term)) return false;
    }
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    return true;
  });

  const expiringCount = contracts.filter(c => c.status === 'SẮP_HẾT_HẠN').length;

  const handleExportCSV = () => {
    const rows = [
      ['STT', 'Số Hợp Đồng', 'Họ và tên Cán bộ', 'Mã CB', 'Đơn vị', 'Chức danh', 'Loại hợp đồng', 'Ngày bắt đầu', 'Ngày kết thúc', 'Bậc lương', 'Hệ số lương', 'Trạng thái'],
      ...filtered.map((c, idx) => [
        String(idx + 1),
        c.contractNo,
        c.employeeName,
        c.employeeCode,
        c.departmentName,
        c.position,
        c.contractType,
        formatDate(c.startDate),
        formatDate(c.endDate),
        String(c.salaryGrade),
        String(c.salaryCoefficient),
        c.status
      ])
    ];
    downloadCSV(`Danh_sach_hop_dong_lao_dong_MTTQ_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === employeeId);
    if (!emp) return;

    onCreateContract({
      contractNo,
      employeeId: emp.id,
      employeeCode: emp.code,
      employeeName: emp.fullName,
      departmentName: emp.work.departmentName,
      position: emp.work.position,
      contractType,
      startDate,
      endDate,
      salaryGrade,
      salaryCoefficient: salaryCoeff,
      status: 'ĐANG_HIỆU_LỰC',
      signDate: new Date().toISOString().split('T')[0]
    });

    setShowAddModal(false);
  };

  const handleStartEdit = (c: EmploymentContract) => {
    setEditingContract(c);
    setEditEmployeeId(c.employeeId || '');
    setEditContractNo(c.contractNo || '');
    setEditContractType(c.contractType || '');
    setEditStartDate(c.startDate || '');
    setEditEndDate(c.endDate || '');
    setEditSalaryGrade(c.salaryGrade || 1);
    setEditSalaryCoeff(c.salaryCoefficient || 2.34);
    setEditStatus(c.status || 'ĐANG_HIỆU_LỰC');
    setShowEditModal(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContract || !onUpdateContract) return;

    const emp = employees.find(e => e.id === editEmployeeId);
    
    onUpdateContract(editingContract.id, {
      contractNo: editContractNo,
      employeeId: emp ? emp.id : editingContract.employeeId,
      employeeCode: emp ? emp.code : editingContract.employeeCode,
      employeeName: emp ? emp.fullName : editingContract.employeeName,
      departmentName: emp ? emp.work.departmentName : editingContract.departmentName,
      position: emp ? emp.work.position : editingContract.position,
      contractType: editContractType,
      startDate: editStartDate,
      endDate: editEndDate,
      salaryGrade: editSalaryGrade,
      salaryCoefficient: editSalaryCoeff,
      status: editStatus,
    });

    setShowEditModal(false);
    setEditingContract(null);
  };

  const handleDeleteContractAction = (c: EmploymentContract) => {
    if (!onDeleteContract) return;
    if (window.confirm(`Bạn có chắc chắn muốn XÓA hợp đồng số ${c.contractNo} của cán bộ ${c.employeeName}?`)) {
      onDeleteContract(c.id);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-600" />
            QUẢN LÝ HỢP ĐỒNG LAO ĐỘNG (NGHỊ ĐỊNH 111/2022/NĐ-CP)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi danh sách hợp đồng, thời hạn, gia hạn và cảnh báo tự động hợp đồng sắp hết hạn dưới 60 ngày
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Xuất danh sách
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Tạo hợp đồng mới
          </button>
        </div>
      </div>

      {/* Warning Box */}
      {expiringCount > 0 && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-2xl flex items-center gap-3 text-amber-900 dark:text-amber-200 text-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <strong className="font-bold">Cảnh báo tự động: </strong>
            Có <strong>{expiringCount}</strong> hợp đồng lao động sắp hết hạn trong vòng 60 ngày tới. Vui lòng kiểm tra và thực hiện thủ tục ký gia hạn hợp đồng hoặc thanh lý.
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo Số hợp đồng, Tên cán bộ..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none"
        >
          <option value="ALL">-- Tất cả Trạng thái --</option>
          <option value="ĐANG_HIỆU_LỰC">Đang hiệu lực</option>
          <option value="SẮP_HẾT_HẠN">Sắp hết hạn (&lt;60 ngày)</option>
          <option value="ĐÃ_THANH_LÝ">Đã thanh lý</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b">
                <th className="p-3">Số Hợp đồng</th>
                <th className="p-3">Họ và tên Cán bộ</th>
                <th className="p-3">Đơn vị & Chức danh</th>
                <th className="p-3">Loại hợp đồng</th>
                <th className="p-3">Thời hạn (Từ — Đến)</th>
                <th className="p-3">Hệ số lương</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3 text-center min-w-[90px]">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="p-3 font-mono font-bold text-sky-700">{c.contractNo}</td>
                  <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">{c.employeeName} ({c.employeeCode})</td>
                  <td className="p-3 text-slate-600">{c.position} • {c.departmentName}</td>
                  <td className="p-3 text-slate-700 font-medium">{c.contractType}</td>
                  <td className="p-3 font-medium text-slate-800">
                    {formatDate(c.startDate)} — {formatDate(c.endDate)}
                  </td>
                  <td className="p-3 font-bold text-teal-600">
                    Bậc {c.salaryGrade} ({c.salaryCoefficient})
                  </td>
                  <td className="p-3">
                    <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      c.status === 'ĐANG_HIỆU_LỰC' ? 'bg-emerald-100 text-emerald-800' :
                      c.status === 'SẮP_HẾT_HẠN' ? 'bg-amber-100 text-amber-900 animate-pulse' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {c.status === 'SẮP_HẾT_HẠN' ? 'Sắp hết hạn (<60 ngày)' : c.status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => handleStartEdit(c)}
                        className="p-1.5 text-sky-600 hover:text-sky-800 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-lg transition"
                        title="Chỉnh sửa hợp đồng"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteContractAction(c)}
                        className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition"
                        title="Xóa hợp đồng"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base">TẠO HỢP ĐỒNG LAO ĐỘNG MỚI</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Chọn cán bộ (*)</label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 font-semibold"
                  required
                >
                  <option value="">-- Chọn cán bộ --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.code}) - {e.work.departmentName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Số Hợp đồng (*)</label>
                <input
                  type="text"
                  value={contractNo}
                  onChange={(e) => setContractNo(e.target.value)}
                  className="w-full p-2 border rounded-lg font-mono bg-slate-50"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Loại hợp đồng</label>
                <input
                  type="text"
                  value={contractType}
                  onChange={(e) => setContractType(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Ngày bắt đầu</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Ngày kết thúc</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 font-semibold bg-slate-200 rounded-xl">Hủy</button>
                <button type="submit" className="px-4 py-2 font-bold bg-sky-600 text-white rounded-xl shadow">Lưu hợp đồng</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Contract Modal */}
      {showEditModal && editingContract && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Pencil className="w-5 h-5 text-sky-600" />
                CẬP NHẬT HỢP ĐỒNG LAO ĐỘNG
              </h3>
              <button onClick={() => setShowEditModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Cán bộ ký hợp đồng (*)</label>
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
                  <label className="block font-semibold mb-1">Số Hợp đồng (*)</label>
                  <input
                    type="text"
                    value={editContractNo}
                    onChange={(e) => setEditContractNo(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Trạng thái hợp đồng (*)</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-semibold"
                  >
                    <option value="ĐANG_HIỆU_LỰC">Đang hiệu lực</option>
                    <option value="SẮP_HẾT_HẠN">Sắp hết hạn (&lt;60 ngày)</option>
                    <option value="ĐÃ_THANH_LÝ">Đã thanh lý</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Loại hợp đồng (*)</label>
                <input
                  type="text"
                  value={editContractType}
                  onChange={(e) => setEditContractType(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Bậc lương</label>
                  <input
                    type="number"
                    value={editSalaryGrade}
                    onChange={(e) => setEditSalaryGrade(parseInt(e.target.value) || 1)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Hệ số lương</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editSalaryCoeff}
                    onChange={(e) => setEditSalaryCoeff(parseFloat(e.target.value) || 2.34)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Ngày bắt đầu</label>
                  <input
                    type="date"
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Ngày kết thúc</label>
                  <input
                    type="date"
                    value={editEndDate}
                    onChange={(e) => setEditEndDate(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                    required
                  />
                </div>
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
