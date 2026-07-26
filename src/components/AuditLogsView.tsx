import React from 'react';
import { History, Shield, Laptop, RefreshCw, Image as ImageIcon, Camera } from 'lucide-react';
import { AuditLog, SystemSettings } from '../types';

interface AuditLogsViewProps {
  auditLogs: AuditLog[];
  settings: SystemSettings;
  onUpdateSettings: (s: Partial<SystemSettings>) => void;
  onResetSeed: () => void;
  onOpenLogoModal?: () => void;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({
  auditLogs,
  settings,
  onUpdateSettings,
  onResetSeed,
  onOpenLogoModal
}) => {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <History className="w-5 h-5 text-sky-600" />
            NHẬT KÝ TRUY CẬP VÀ CẤU HÌNH THAM SỐ HỆ THỐNG
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ghi vết toàn bộ hành vi người dùng, đăng nhập, chỉnh sửa hồ sơ và thiết lập cấu hình tổng thể
          </p>
        </div>

        <button
          onClick={() => {
            if (confirm('Khôi phục lại dữ liệu mẫu gốc ban đầu của Ủy ban MTTQ Tỉnh Điện Biên?')) {
              onResetSeed();
            }
          }}
          className="px-3.5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl shadow transition flex items-center gap-1.5 shrink-0"
        >
          <RefreshCw className="w-4 h-4" /> Khôi phục dữ liệu mẫu
        </button>
      </div>

      {/* System Settings Box */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-sky-800 dark:text-sky-300">CẤU HÌNH THAM SỐ TỔ CHỨC, BIỂU TRƯNG & BẢO MẬT</h3>
        
        {/* Logo Management Row */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt="Logo cơ quan"
                className="w-12 h-12 object-contain rounded-full bg-white p-1 border shadow-sm shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-amber-400 p-0.5 shadow-md flex items-center justify-center shrink-0 border-2 border-amber-200">
                <div className="w-full h-full rounded-full bg-red-600 flex items-center justify-center text-amber-300 font-bold text-xs text-center border border-amber-300">
                  <div className="flex flex-col items-center justify-center leading-none">
                    <span className="text-[10px] text-amber-200">MTTQ</span>
                    <span className="text-[8px] font-semibold text-white">ĐIỆN BIÊN</span>
                  </div>
                </div>
              </div>
            )}
            <div>
              <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-sky-600" />
                Logo Biểu Trưng Cơ Quan
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {settings.logoUrl ? 'Đã cài đặt Logo tùy chỉnh' : 'Đang sử dụng Huy hiệu biểu trưng mặc định của Mặt trận'}
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenLogoModal && onOpenLogoModal()}
            className="px-4 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5 shrink-0 text-xs"
          >
            <Camera className="w-4 h-4" /> Thay đổi / Tải lên Logo mới
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block mb-1">Tên cơ quan đơn vị:</span>
            <input
              type="text"
              value={settings.agencyName}
              onChange={(e) => onUpdateSettings({ agencyName: e.target.value })}
              className="w-full p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold"
            />
          </div>

          <div>
            <span className="text-slate-400 block mb-1">Tuổi nghỉ hưu Nam / Nữ:</span>
            <div className="flex gap-2">
              <input
                type="number"
                value={settings.retirementAgeMale || 62}
                onChange={(e) => onUpdateSettings({ retirementAgeMale: Number(e.target.value) })}
                className="w-1/2 p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold"
              />
              <input
                type="number"
                value={settings.retirementAgeFemale || 60}
                onChange={(e) => onUpdateSettings({ retirementAgeFemale: Number(e.target.value) })}
                className="w-1/2 p-2 border rounded-lg bg-slate-50 dark:bg-slate-800 font-bold"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-3 bg-slate-100 dark:bg-slate-800 border-b font-bold text-xs text-slate-800 dark:text-slate-200">
          NHẬT KÝ THAO TÁC CỦA NGƯỜI DÙNG (AUDIT LOGS)
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/60 font-bold border-b text-slate-600">
              <th className="p-2.5">Thời gian</th>
              <th className="p-2.5">Tài khoản</th>
              <th className="p-2.5">Họ tên</th>
              <th className="p-2.5">Hành động</th>
              <th className="p-2.5">Nội dung chi tiết</th>
              <th className="p-2.5">Địa chỉ IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {auditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="p-2.5 text-slate-500 font-mono text-[10px]">{log.timestamp}</td>
                <td className="p-2.5 font-mono font-bold text-sky-700">{log.username}</td>
                <td className="p-2.5 font-semibold text-slate-800 dark:text-slate-200">{log.userFullName}</td>
                <td className="p-2.5 font-bold text-slate-700">{log.action}</td>
                <td className="p-2.5 text-slate-600">{log.details}</td>
                <td className="p-2.5 font-mono text-slate-400">{log.ipAddress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
