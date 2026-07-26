import React, { useState } from 'react';
import { CalendarDays, Plus, CheckCircle2, XCircle, Clock, AlertCircle, Save, X } from 'lucide-react';
import { LeaveRequest, Employee, RoleType } from '../types';
import { formatDate } from '../utils/helpers';

interface LeavesViewProps {
  leaves: LeaveRequest[];
  employees: Employee[];
  onCreateLeave: (leave: Partial<LeaveRequest>) => void;
  onApproveLeave: (id: string, status: string, opinion: string) => void;
  currentUserRole: RoleType;
}

export const LeavesView: React.FC<LeavesViewProps> = ({
  leaves,
  employees,
  onCreateLeave,
  onApproveLeave,
  currentUserRole
}) => {
  const [showAddModal, setShowAddModal] = useState(false);

  const [employeeId, setEmployeeId] = useState('');
  const [leaveType, setLeaveType] = useState('Nghỉ phép năm');
  const [fromDate, setFromDate] = useState('2026-08-01');
  const [toDate, setToDate] = useState('2026-08-03');
  const [totalDays, setTotalDays] = useState(3);
  const [reason, setReason] = useState('');

  const [reviewingLeave, setReviewingLeave] = useState<LeaveRequest | null>(null);
  const [reviewOpinion, setReviewOpinion] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === employeeId);
    if (!emp) return;

    onCreateLeave({
      employeeId: emp.id,
      employeeCode: emp.code,
      employeeName: emp.fullName,
      departmentName: emp.work.departmentName,
      leaveType,
      fromDate,
      toDate,
      totalDays: Number(totalDays),
      reason,
      status: 'CHỜ_PHÊ_DUYỆT',
      createdAt: new Date().toISOString().split('T')[0]
    });

    setShowAddModal(false);
  };

  const handleApproveAction = (status: 'ĐÃ_PHÊ_DUYỆT' | 'TỪ_CHỐI') => {
    if (!reviewingLeave) return;
    onApproveLeave(reviewingLeave.id, status, reviewOpinion || (status === 'ĐÃ_PHÊ_DUYỆT' ? 'Đồng ý duyệt đơn nghỉ phép' : 'Chưa sắp xếp được công tác'));
    setReviewingLeave(null);
    setReviewOpinion('');
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-sky-600" />
            QUẢN LÝ NGHỈ PHÉP TRỰC TUYẾN & DUYỆT ĐƠN NGHỈ
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tạo đơn xin nghỉ phép, theo dõi quỹ ngày phép năm và quy trình phê duyệt trực tuyến đa cấp
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Gửi đơn nghỉ phép
        </button>
      </div>

      {/* Grid of Leave Requests */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {leaves.map((l) => (
          <div key={l.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{l.employeeName} ({l.employeeCode})</span>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                l.status === 'ĐÃ_PHÊ_DUYỆT' ? 'bg-emerald-100 text-emerald-800' :
                l.status === 'TỪ_CHỐI' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-900 animate-pulse'
              }`}>
                {l.status === 'CHỜ_PHÊ_DUYỆT' ? 'Chờ phê duyệt' : l.status}
              </span>
            </div>

            <div className="text-xs text-slate-500">{l.departmentName}</div>

            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-1 text-xs">
              <div>Loại phép: <strong className="text-sky-700">{l.leaveType}</strong></div>
              <div>Thời gian: <strong>{formatDate(l.fromDate)} — {formatDate(l.toDate)}</strong> ({l.totalDays} ngày)</div>
              <div>Lý do: <span className="italic text-slate-600">"{l.reason}"</span></div>
            </div>

            {l.approverOpinion && (
              <div className="text-[11px] text-slate-500 bg-sky-50/50 p-2 rounded border border-sky-100">
                Ý kiến lãnh đạo: <strong>{l.approverOpinion}</strong> (Duyệt bởi: {l.approvedByName || 'Lãnh đạo'})
              </div>
            )}

            {l.status === 'CHỜ_PHÊ_DUYỆT' && (currentUserRole === 'ADMIN' || currentUserRole === 'LEADER' || currentUserRole === 'OFFICE') && (
              <button
                onClick={() => setReviewingLeave(l)}
                className="w-full py-1.5 text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl transition shadow"
              >
                Xét duyệt đơn phép →
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base">GỬI ĐƠN NGHỈ PHÉP TRỰC TUYẾN</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Cán bộ xin nghỉ (*)</label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full p-2 border rounded-lg font-semibold bg-slate-50"
                  required
                >
                  <option value="">-- Chọn cán bộ --</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.fullName} ({e.code})</option>)}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Loại phép</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50"
                >
                  <option value="Nghỉ phép năm">Nghỉ phép năm</option>
                  <option value="Nghỉ việc riêng hưởng nguyên lương">Nghỉ việc riêng (Kết hôn, hiếu hỷ...)</option>
                  <option value="Nghỉ ốm đau / Thai sản">Nghỉ ốm đau / Thai sản</option>
                  <option value="Nghỉ không hưởng lương">Nghỉ không hưởng lương</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Từ ngày</label>
                  <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Đến ngày</label>
                  <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50" required />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Tổng số ngày nghỉ</label>
                <input type="number" value={totalDays} onChange={(e) => setTotalDays(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold text-sky-600 bg-slate-50" required />
              </div>

              <div>
                <label className="block font-semibold mb-1">Lý do xin nghỉ</label>
                <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50" required />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 font-semibold bg-slate-200 rounded-xl">Hủy</button>
                <button type="submit" className="px-4 py-2 font-bold bg-sky-600 text-white rounded-xl shadow">Gửi đơn ngay</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewingLeave && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base">XÉT DUYỆT ĐƠN NGHỈ PHÉP</h3>
              <button onClick={() => setReviewingLeave(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="text-xs space-y-2 bg-slate-50 p-3 rounded-xl">
              <div>Cán bộ: <strong>{reviewingLeave.employeeName}</strong></div>
              <div>Thời gian: {formatDate(reviewingLeave.fromDate)} — {formatDate(reviewingLeave.toDate)} ({reviewingLeave.totalDays} ngày)</div>
              <div>Lý do: <em>"{reviewingLeave.reason}"</em></div>
            </div>

            <div>
              <label className="block font-semibold text-xs mb-1">Ý kiến chỉ đạo của Lãnh đạo</label>
              <textarea
                rows={3}
                value={reviewOpinion}
                onChange={(e) => setReviewOpinion(e.target.value)}
                placeholder="Nhập ý kiến duyệt đơn..."
                className="w-full p-2 text-xs border rounded-lg bg-slate-50"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                onClick={() => handleApproveAction('TỪ_CHỐI')}
                className="px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-xl shadow"
              >
                Từ chối
              </button>
              <button
                onClick={() => handleApproveAction('ĐÃ_PHÊ_DUYỆT')}
                className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow"
              >
                Phê duyệt đơn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
