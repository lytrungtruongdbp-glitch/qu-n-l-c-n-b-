import React, { useState } from 'react';
import { FileCheck2, CheckCircle, XCircle, Clock, Eye, Save, X } from 'lucide-react';
import { ProfileUpdateRequest, RoleType } from '../types';
import { formatDate } from '../utils/helpers';

interface ProfileRequestsViewProps {
  requests: ProfileUpdateRequest[];
  onReviewRequest: (id: string, status: string, rejectionReason?: string) => void;
  currentUserRole: RoleType;
}

export const ProfileRequestsView: React.FC<ProfileRequestsViewProps> = ({
  requests,
  onReviewRequest,
  currentUserRole
}) => {
  const [reviewingReq, setReviewingReq] = useState<ProfileUpdateRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleAction = (status: 'ĐÃ_PHÊ_DUYỆT' | 'TỪ_CHỐI') => {
    if (!reviewingReq) return;
    onReviewRequest(reviewingReq.id, status, rejectionReason);
    setReviewingReq(null);
    setRejectionReason('');
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-sky-600" />
          QUẢN LÝ YÊU CẦU ĐỀ NGHỊ CẬP NHẬT HỒ SƠ TỪ CÁN BỘ CÁ NHÂN
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Tiếp nhận các đề nghị thay đổi thông tin cá nhân (SĐT, Email, Bằng cấp mới, Chứng chỉ) và duyệt cập nhật trực tiếp vào cơ sở dữ liệu
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b">
              <th className="p-3">Mã Yêu cầu</th>
              <th className="p-3">Họ và tên Cán bộ đề nghị</th>
              <th className="p-3">Nội dung thay đổi / Cập nhật</th>
              <th className="p-3">Lý do điều chỉnh</th>
              <th className="p-3">Ngày gửi đề nghị</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {requests.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="p-3 font-mono font-bold text-sky-700">{r.id}</td>
                <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">{r.employeeName} ({r.employeeCode})</td>
                <td className="p-3">
                  <div className="p-2 bg-slate-50 rounded border text-[11px] font-mono">
                    {JSON.stringify(r.requestedChanges)}
                  </div>
                </td>
                <td className="p-3 text-slate-600 italic">"{r.reason}"</td>
                <td className="p-3 text-slate-500">{formatDate(r.createdAt)}</td>
                <td className="p-3">
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                    r.status === 'ĐÃ_PHÊ_DUYỆT' ? 'bg-emerald-100 text-emerald-800' :
                    r.status === 'TỪ_CHỐI' ? 'bg-red-100 text-red-800' : 'bg-sky-100 text-sky-800 animate-pulse'
                  }`}>
                    {r.status === 'CHỜ_DUYỆT' ? 'Chờ duyệt' : r.status}
                  </span>
                </td>
                <td className="p-3 text-center">
                  {r.status === 'CHỜ_DUYỆT' && (currentUserRole === 'ADMIN' || currentUserRole === 'OFFICE') && (
                    <button
                      onClick={() => setReviewingReq(r)}
                      className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg transition"
                    >
                      Xử lý đề nghị →
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {reviewingReq && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base">XÉT DUYỆT CẬP NHẬT HỒ SƠ CÁN BỘ</h3>
              <button onClick={() => setReviewingReq(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="text-xs space-y-2 bg-slate-50 p-3 rounded-xl">
              <div>Cán bộ: <strong>{reviewingReq.employeeName}</strong></div>
              <div>Nội dung đề nghị:</div>
              <pre className="p-2 bg-slate-200 rounded text-[11px] font-mono overflow-x-auto">
                {JSON.stringify(reviewingReq.requestedChanges, null, 2)}
              </pre>
            </div>

            <div>
              <label className="block font-semibold text-xs mb-1">Lý do từ chối (Nếu không phê duyệt)</label>
              <textarea
                rows={2}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Nhập lý do nếu từ chối..."
                className="w-full p-2 text-xs border rounded-lg bg-slate-50"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                onClick={() => handleAction('TỪ_CHỐI')}
                className="px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-xl shadow"
              >
                Từ chối đề nghị
              </button>
              <button
                onClick={() => handleAction('ĐÃ_PHÊ_DUYỆT')}
                className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow"
              >
                Phê duyệt & Cập nhật CSDL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
