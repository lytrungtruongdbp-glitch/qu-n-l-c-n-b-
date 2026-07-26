import React, { useState } from 'react';
import {
  Bell,
  Search,
  User as UserIcon,
  LogOut,
  Key,
  Sun,
  Moon,
  ZoomIn,
  ZoomOut,
  Building,
  CheckCircle2,
  AlertCircle,
  Menu,
  Camera
} from 'lucide-react';
import { User, NotificationItem, SystemSettings } from '../types';

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  settings: SystemSettings;
  onUpdateSettings: (s: Partial<SystemSettings>) => void;
  onOpenChangePassword: () => void;
  onOpenLogoModal?: () => void;
  toggleSidebar: () => void;
  activeModule: string;
  onNavigate: (module: string) => void;
  globalSearch: string;
  setGlobalSearch: (term: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onLogout,
  notifications,
  onMarkNotificationRead,
  settings,
  onUpdateSettings,
  onOpenChangePassword,
  onOpenLogoModal,
  toggleSidebar,
  onNavigate,
  globalSearch,
  setGlobalSearch
}) => {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleZoomIn = () => {
    if (settings.fontSizeScale < 120) {
      onUpdateSettings({ fontSizeScale: settings.fontSizeScale + 10 });
    }
  };

  const handleZoomOut = () => {
    if (settings.fontSizeScale > 90) {
      onUpdateSettings({ fontSizeScale: settings.fontSizeScale - 10 });
    }
  };

  const toggleTheme = () => {
    onUpdateSettings({ themeMode: settings.themeMode === 'light' ? 'dark' : 'light' });
  };

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-blue-900 via-sky-900 to-teal-800 text-white shadow-lg border-b border-sky-700/50">
      <div className="px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Left Side: Brand Logo & Agency Name */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-white/10 transition text-sky-100"
            title="Thu gọn / Mới menu"
            id="btn-toggle-sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            {/* Fatherland Front Vietnam Emblem Badge SVG or Custom Uploaded Logo */}
            <div
              className="relative group cursor-pointer shrink-0"
              onClick={() => onOpenLogoModal ? onOpenLogoModal() : onNavigate('audit-logs')}
              title="Nhấp vào đây để thay đổi Logo biểu trưng cơ quan"
            >
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt="Logo cơ quan"
                  className="w-10 h-10 object-contain rounded-full shadow-md bg-white/10 p-0.5 border-2 border-amber-300"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-amber-400 p-0.5 shadow-md flex items-center justify-center border-2 border-amber-200">
                  <div className="w-full h-full rounded-full bg-red-600 flex items-center justify-center text-amber-300 font-bold text-xs text-center border border-amber-300">
                    <div className="flex flex-col items-center justify-center leading-none">
                      <span className="text-[10px] text-amber-200">MTTQ</span>
                      <span className="text-[8px] font-semibold text-white">ĐIỆN BIÊN</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Hover Edit Overlay Badge */}
              <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                <Camera className="w-4 h-4" />
              </div>
            </div>

            <div className="hidden sm:block cursor-pointer" onClick={() => onNavigate('dashboard')}>
              <h1 className="text-sm font-bold tracking-tight text-white leading-tight uppercase font-sans">
                {settings.agencyName || 'ỦY BAN MẶT TRẬN TỔ QUỐC VIỆT NAM TỈNH ĐIỆN BIÊN'}
              </h1>
              <p className="text-[11px] text-cyan-200 font-medium tracking-wide">
                {settings.subTitle || 'PHẦN MỀM QUẢN LÝ NHÂN SỰ NỘI BỘ'}
              </p>
            </div>
          </div>
        </div>

        {/* Middle: Global Search */}
        <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-sky-300" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                if (e.target.value.trim().length > 0) {
                  onNavigate('employees');
                }
              }}
              placeholder="Tìm nhanh cán bộ (Họ tên, CCCD, Email, Mã CB)..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-sky-950/60 border border-sky-600/60 text-white placeholder-sky-300/70 focus:outline-none focus:ring-2 focus:ring-amber-400/80 transition"
              id="input-global-search"
            />
          </div>
        </div>

        {/* Right Side: Tools, Notifications, Theme, User profile */}
        <div className="flex items-center gap-2">
          {/* Text Zoom Controls */}
          <div className="hidden sm:flex items-center bg-sky-950/50 rounded-lg p-1 border border-sky-700/50">
            <button
              onClick={handleZoomOut}
              className="p-1 text-sky-200 hover:text-white rounded hover:bg-white/10"
              title="Phóng nhỏ chữ"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] px-1 text-cyan-200 font-semibold">{settings.fontSizeScale}%</span>
            <button
              onClick={handleZoomIn}
              className="p-1 text-sky-200 hover:text-white rounded hover:bg-white/10"
              title="Phóng to chữ"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-white/10 text-sky-200 hover:text-amber-300 transition"
            title={settings.themeMode === 'light' ? 'Chế độ Tối' : 'Chế độ Sáng'}
          >
            {settings.themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Notification Bell Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className="p-2 rounded-lg hover:bg-white/10 text-sky-100 relative transition"
              title="Thông báo hệ thống"
              id="btn-notifications-bell"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 px-1.5 py-0.5 text-[9px] font-bold bg-amber-500 text-slate-900 rounded-full animate-pulse border border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-100">Thông báo & Cảnh báo</span>
                  </div>
                  <span className="text-[10px] bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300 px-2 py-0.5 rounded-full font-medium">
                    {unreadCount} chưa đọc
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Không có thông báo mới nào
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => {
                          onMarkNotificationRead(notif.id);
                          onNavigate('notifications');
                          setShowNotifDropdown(false);
                        }}
                        className={`p-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition ${
                          !notif.isRead ? 'bg-sky-50/60 dark:bg-sky-950/30' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="font-semibold text-sky-900 dark:text-sky-300 flex items-center gap-1.5">
                            {!notif.isRead && <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />}
                            {notif.title}
                          </span>
                          <span className="text-[10px] text-slate-400 shrink-0">{notif.createdAt}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed line-clamp-2">
                          {notif.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-700 text-center">
                  <button
                    onClick={() => {
                      onNavigate('notifications');
                      setShowNotifDropdown(false);
                    }}
                    className="text-xs text-sky-700 dark:text-sky-400 font-medium hover:underline"
                  >
                    Xem tất cả thông báo hệ thống →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Account Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/10 transition text-left"
              id="btn-user-profile-menu"
            >
              <div className="w-8 h-8 rounded-full bg-amber-400/20 border border-amber-300 flex items-center justify-center text-amber-200 font-bold text-xs shrink-0">
                {currentUser?.fullName ? currentUser.fullName.charAt(0) : 'U'}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold leading-tight text-white">{currentUser?.fullName || 'Người dùng'}</div>
                <div className="text-[10px] text-cyan-200 font-medium">{currentUser?.role || 'Cán bộ'}</div>
              </div>
            </button>

            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden">
                <div className="p-3.5 bg-gradient-to-r from-sky-50 to-teal-50 dark:from-slate-800 dark:to-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-xs text-sky-950 dark:text-sky-200">{currentUser?.fullName}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{currentUser?.email}</div>
                  <div className="mt-2 inline-block px-2 py-0.5 text-[10px] font-semibold bg-sky-200 text-sky-900 dark:bg-sky-900 dark:text-sky-200 rounded">
                    Vai trò: {currentUser?.role}
                  </div>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onOpenChangePassword();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <Key className="w-3.5 h-3.5 text-sky-600" />
                    Đổi mật khẩu cá nhân
                  </button>

                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onNavigate('settings');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <Building className="w-3.5 h-3.5 text-teal-600" />
                    Cấu hình hệ thống
                  </button>

                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 font-medium"
                    id="btn-logout"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Đăng xuất khỏi hệ thống
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
