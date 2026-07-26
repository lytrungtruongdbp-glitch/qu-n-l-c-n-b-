import React from 'react';
import { Bell, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ notifications, onMarkRead }) => {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Bell className="w-5 h-5 text-sky-600" />
          TẤT CẢ THÔNG BÁO VÀ CẢNH BÁO TỰ ĐỘNG HỆ THỐNG
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Danh sách cảnh báo tự động nâng lương, hết hạn hợp đồng, lịch sinh nhật và thông báo từ Ban Thường trực
        </p>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => onMarkRead(n.id)}
            className={`p-4 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
              !n.isRead ? 'bg-sky-50/80 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className={`p-2 rounded-xl shrink-0 ${!n.isRead ? 'bg-amber-400 text-slate-900' : 'bg-slate-200 text-slate-600'}`}>
              <Bell className="w-5 h-5" />
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100">{n.title}</h3>
                <span className="text-[10px] text-slate-400">{n.createdAt}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
