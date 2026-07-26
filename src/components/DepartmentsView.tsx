import React, { useState } from 'react';
import { Network, Plus, Edit, Users, Building, ChevronRight, Save, X } from 'lucide-react';
import { Department, Employee } from '../types';

interface DepartmentsViewProps {
  departments: Department[];
  employees: Employee[];
  onAddDepartment: (dept: Partial<Department>) => void;
  onUpdateDepartment: (id: string, dept: Partial<Department>) => void;
}

export const DepartmentsView: React.FC<DepartmentsViewProps> = ({
  departments,
  employees,
  onAddDepartment,
  onUpdateDepartment
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [assignedQuota, setAssignedQuota] = useState(5);
  const [type, setType] = useState<Department['type']>('BAN_CHUYEN_MON');

  const handleOpenAdd = () => {
    setEditingDept(null);
    setCode(`PB-${Math.floor(Math.random()*900)+100}`);
    setName('');
    setShortName('');
    setAssignedQuota(5);
    setType('BAN_CHUYEN_MON');
    setShowModal(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setEditingDept(dept);
    setCode(dept.code);
    setName(dept.name);
    setShortName(dept.shortName);
    setAssignedQuota(dept.assignedQuota);
    setType(dept.type);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingDept) {
      onUpdateDepartment(editingDept.id, {
        code,
        name,
        shortName: shortName || name,
        assignedQuota: Number(assignedQuota),
        type
      });
    } else {
      onAddDepartment({
        code,
        name,
        shortName: shortName || name,
        assignedQuota: Number(assignedQuota),
        type
      });
    }
    setShowModal(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Network className="w-5 h-5 text-sky-600" />
            CƠ CẤU TỔ CHỨC CÁC BAN, ĐƠN VỊ VÀ TỔ CHỨC CHÍNH TRỊ - XÃ HỘI
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý Ban Thường trực, Văn phòng, các ban chuyên môn, tổ chức trực thuộc và định mức chỉ tiêu biên chế
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Thêm đơn vị / ban mới
        </button>
      </div>

      {/* Grid of Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => {
          const deptEmployees = employees.filter(e => e.work.departmentId === dept.id);
          const currentHeadcount = deptEmployees.length;
          const quotaPercentage = Math.round((currentHeadcount / (dept.assignedQuota || 1)) * 100);

          return (
            <div
              key={dept.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded border">
                    {dept.code}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    dept.type === 'THUONG_TRUC' ? 'bg-amber-100 text-amber-900' :
                    dept.type === 'VAN_PHONG' ? 'bg-sky-100 text-sky-900' :
                    dept.type === 'TO_CHUC_CTXH' ? 'bg-purple-100 text-purple-900' : 'bg-teal-100 text-teal-900'
                  }`}>
                    {dept.type === 'THUONG_TRUC' ? 'Thường trực' :
                     dept.type === 'VAN_PHONG' ? 'Văn phòng' :
                     dept.type === 'TO_CHUC_CTXH' ? 'Đoàn thể CT-XH' : 'Ban chuyên môn'}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                  {dept.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">Trưởng đơn vị / Trưởng ban: <strong>{dept.leaderName || 'Chưa phân công'}</strong></p>

                {/* Quota Progress Bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Biên chế hiện có:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {currentHeadcount} / {dept.assignedQuota} chỉ tiêu ({quotaPercentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        quotaPercentage > 100 ? 'bg-red-500' : quotaPercentage >= 80 ? 'bg-emerald-500' : 'bg-sky-500'
                      }`}
                      style={{ width: `${Math.min(quotaPercentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Department Staff Avatars list */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex -space-x-2 overflow-hidden">
                  {deptEmployees.slice(0, 5).map(e => (
                    <img
                      key={e.id}
                      src={e.avatarUrl}
                      alt={e.fullName}
                      title={`${e.fullName} (${e.work.position})`}
                      className="inline-block h-7 w-7 rounded-full ring-2 ring-white dark:ring-slate-900 object-cover"
                    />
                  ))}
                  {deptEmployees.length > 5 && (
                    <span className="flex items-center justify-center h-7 w-7 rounded-full ring-2 ring-white bg-slate-200 text-slate-700 text-[10px] font-bold">
                      +{deptEmployees.length - 5}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handleOpenEdit(dept)}
                  className="px-2.5 py-1 text-xs text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950 hover:bg-sky-100 rounded-lg transition font-medium flex items-center gap-1"
                >
                  <Edit className="w-3.5 h-3.5" /> Sửa
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                {editingDept ? 'CẬP NHẬT THÔNG TIN ĐƠN VỊ' : 'THÊM MỚI ĐƠN VỊ / BAN CHUYÊN MÔN'}
              </h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Mã đơn vị (*)</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full p-2 border rounded-lg font-mono bg-slate-50 dark:bg-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Tên đầy đủ (*)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ban Tuyên giáo - Phong trào"
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Tên viết tắt</label>
                <input
                  type="text"
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  placeholder="e.g. Ban Tuyên giáo"
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Loại hình đơn vị</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800"
                >
                  <option value="THUONG_TRUC">Ban Thường trực</option>
                  <option value="VAN_PHONG">Văn phòng Ủy ban</option>
                  <option value="BAN_CHUYEN_MON">Ban chuyên môn</option>
                  <option value="TO_CHUC_CTXH">Tổ chức Chính trị - Xã hội trực thuộc</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Chỉ tiêu biên chế được giao (*)</label>
                <input
                  type="number"
                  value={assignedQuota}
                  onChange={(e) => setAssignedQuota(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg font-bold text-sky-600 bg-slate-50 dark:bg-slate-800"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 font-semibold bg-slate-200 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-sky-600 text-white rounded-xl shadow"
                >
                  Lưu đơn vị
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
