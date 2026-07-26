import React from 'react';
import {
  LayoutDashboard,
  Users,
  Network,
  FileText,
  Clock,
  CalendarDays,
  CheckSquare,
  GraduationCap,
  Award,
  Star,
  UserCheck,
  FileCheck2,
  BarChart3,
  Bell,
  ListTree,
  ShieldCheck,
  History,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  activeModule: string;
  onNavigate: (module: string) => void;
  isOpen: boolean;
  counts?: {
    employees?: number;
    contractsWarning?: number;
    leavesPending?: number;
    profileRequestsPending?: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onNavigate,
  isOpen,
  counts
}) => {
  const menuGroups = [
    {
      title: 'TỔNG QUAN & HỒ SƠ',
      items: [
        { id: 'dashboard', label: 'Trang tổng quan', icon: LayoutDashboard },
        { id: 'employees', label: 'Hồ sơ nhân sự', icon: Users, badge: counts?.employees },
        { id: 'departments', label: 'Cơ cấu tổ chức', icon: Network },
      ]
    },
    {
      title: 'QUẢN LÝ CHUYÊN MÔN',
      items: [
        { id: 'contracts', label: 'Hợp đồng lao động', icon: FileText, badge: counts?.contractsWarning, badgeColor: 'bg-amber-500' },
        { id: 'attendance', label: 'Chấm công hàng tháng', icon: Clock },
        { id: 'leaves', label: 'Quản lý nghỉ phép', icon: CalendarDays, badge: counts?.leavesPending, badgeColor: 'bg-red-500' },
        { id: 'tasks', label: 'Nhiệm vụ & Công tác', icon: CheckSquare },
      ]
    },
    {
      title: 'ĐÀO TẠO & PHÁT TRIỂN',
      items: [
        { id: 'training', label: 'Đào tạo, bồi dưỡng', icon: GraduationCap },
        { id: 'rewards', label: 'Thi đua, khen thưởng', icon: Award },
        { id: 'evaluations', label: 'Đánh giá, xếp loại', icon: Star },
        { id: 'appointments', label: 'Quy hoạch & Bổ nhiệm', icon: UserCheck },
        { id: 'profile-requests', label: 'Đề nghị cập nhật hồ sơ', icon: FileCheck2, badge: counts?.profileRequestsPending, badgeColor: 'bg-sky-500' },
      ]
    },
    {
      title: 'THỐNG KÊ & HỆ THỐNG',
      items: [
        { id: 'reports', label: 'Báo cáo & Thống kê', icon: BarChart3 },
        { id: 'notifications', label: 'Thông báo & Cảnh báo', icon: Bell },
        { id: 'categories', label: 'Danh mục dùng chung', icon: ListTree },
        { id: 'users-roles', label: 'Tài khoản & Phân quyền', icon: ShieldCheck },
        { id: 'audit-logs', label: 'Nhật ký & Cấu hình', icon: History },
      ]
    }
  ];

  if (!isOpen) {
    return (
      <aside className="w-16 bg-slate-900 text-slate-300 flex flex-col items-center py-4 gap-4 border-r border-slate-800 shrink-0">
        {menuGroups.flatMap(g => g.items).map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`p-2.5 rounded-xl transition relative group ${
                isActive
                  ? 'bg-sky-600 text-white shadow-md'
                  : 'hover:bg-slate-800 text-slate-400 hover:text-slate-100'
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5" />
              {item.badge && item.badge > 0 && (
                <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${(item as any).badgeColor || 'bg-amber-500'}`} />
              )}
            </button>
          );
        })}
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0 shadow-xl select-none">
      <div className="p-3.5 bg-slate-950/80 border-b border-slate-800 text-xs font-semibold text-sky-400 flex items-center justify-between">
        <span>MENU QUẢN LÝ HỆ THỐNG</span>
        <span className="text-[10px] bg-sky-950 text-sky-300 px-2 py-0.5 rounded border border-sky-800">17 Phân hệ</span>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5 custom-scrollbar">
        {menuGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <div className="px-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              {group.title}
            </div>

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  id={`nav-item-${item.id}`}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-600 to-teal-600 text-white font-semibold shadow-md'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && item.badge > 0 ? (
                    <span className={`px-1.5 py-0.2 text-[10px] font-bold text-white rounded-full ${item.badgeColor || 'bg-amber-500'}`}>
                      {item.badge}
                    </span>
                  ) : isActive ? (
                    <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer Info */}
      <div className="p-3 bg-slate-950/90 border-t border-slate-800 text-[11px] text-slate-500 text-center">
        <div className="font-medium text-slate-400">Ủy ban MTTQ Việt Nam tỉnh Điện Biên</div>
        <div className="text-[10px] text-slate-600 mt-0.5">Phiên bản 2026.1 - Chuyển đổi số</div>
      </div>
    </aside>
  );
};
