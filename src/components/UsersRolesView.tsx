import React, { useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Lock,
  Unlock,
  Key,
  UserCheck,
  UserX,
  Edit2,
  Trash2,
  Search,
  Filter,
  Users,
  CheckCircle2,
  AlertTriangle,
  X,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles,
  ShieldAlert,
  Sliders
} from 'lucide-react';
import { User, RoleType, Department, Employee } from '../types';
import { api } from '../api';

interface UsersRolesViewProps {
  currentUser?: User | null;
  currentUserRole?: RoleType;
  departments?: Department[];
  employees?: Employee[];
  users?: User[];
  onRefreshUsers?: () => void;
}

export const UsersRolesView: React.FC<UsersRolesViewProps> = ({
  currentUser,
  currentUserRole = 'ADMIN',
  departments = [],
  employees = [],
  users = [],
  onRefreshUsers
}) => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'RBAC_MATRIX'>('USERS');

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [resetPwdUser, setResetPwdUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [showPersonalPasswordModal, setShowPersonalPasswordModal] = useState(false);

  // Form states - Create / Edit User
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    email: '',
    role: 'EMPLOYEE' as RoleType,
    departmentId: '',
    employeeId: '',
    password: '',
    status: 'HOẠT_ĐỘNG' as 'HOẠT_ĐỘNG' | 'BỊ_KHÓA'
  });

  // Password reset state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);

  // Personal Password Change state
  const [oldPersonalPwd, setOldPersonalPwd] = useState('');
  const [newPersonalPwd, setNewPersonalPwd] = useState('');
  const [confirmPersonalPwd, setConfirmPersonalPwd] = useState('');

  // UI Toast Notice state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Role labels and badge colors
  const getRoleBadge = (role: RoleType) => {
    switch (role) {
      case 'ADMIN':
        return <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 rounded-md">ADMIN - Quản trị viên</span>;
      case 'LEADER':
        return <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-md">LEADER - Lãnh đạo BTT</span>;
      case 'OFFICE':
        return <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 rounded-md">OFFICE - Chuyên viên Tổ chức</span>;
      case 'DEPT_HEAD':
      case 'DEPARTMENT_LEADER':
        return <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-md">DEPT_HEAD - Trưởng ban</span>;
      default:
        return <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-md">EMPLOYEE - Cán bộ chuyên viên</span>;
    }
  };

  // Filter users list
  const filteredUsers = users.filter(u => {
    if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
    if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
    if (search.trim()) {
      const term = search.toLowerCase().trim();
      const matchUsername = u.username.toLowerCase().includes(term);
      const matchName = u.fullName.toLowerCase().includes(term);
      const matchEmail = u.email?.toLowerCase().includes(term);
      const matchDept = u.departmentName?.toLowerCase().includes(term);
      if (!matchUsername && !matchName && !matchEmail && !matchDept) return false;
    }
    return true;
  });

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormData({
      username: '',
      fullName: '',
      email: '',
      role: 'EMPLOYEE',
      departmentId: departments[0]?.id || '',
      employeeId: '',
      password: 'Mttq@' + Math.floor(1000 + Math.random() * 9000),
      status: 'HOẠT_ĐỘNG'
    });
    setShowCreateModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (user: User) => {
    setEditUser(user);
    setFormData({
      username: user.username,
      fullName: user.fullName,
      email: user.email || '',
      role: user.role,
      departmentId: user.departmentId || '',
      employeeId: user.employeeId || '',
      password: '',
      status: user.status
    });
  };

  // Submit Create User
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.fullName.trim()) {
      showToast('Vui lòng nhập Tên đăng nhập và Họ tên người dùng', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const selectedDept = departments.find(d => d.id === formData.departmentId);
      const res = await api.createUser({
        username: formData.username.trim(),
        fullName: formData.fullName.trim(),
        email: formData.email.trim() || `${formData.username.trim()}@mttq.dienbien.gov.vn`,
        role: formData.role,
        departmentId: formData.departmentId || undefined,
        departmentName: selectedDept?.name || undefined,
        employeeId: formData.employeeId || undefined,
        password: formData.password || 'Mttq@2026',
        status: formData.status
      });

      showToast(res.message || 'Tạo tài khoản thành công!');
      setShowCreateModal(false);
      if (onRefreshUsers) onRefreshUsers();
    } catch (err: any) {
      showToast(err.message || 'Lỗi tạo tài khoản', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Edit User
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;

    try {
      setSubmitting(true);
      const selectedDept = departments.find(d => d.id === formData.departmentId);
      const res = await api.updateUser(editUser.id, {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        role: formData.role,
        departmentId: formData.departmentId || undefined,
        departmentName: selectedDept?.name || undefined,
        employeeId: formData.employeeId || undefined,
        status: formData.status
      });

      showToast(res.message || 'Cập nhật tài khoản thành công!');
      setEditUser(null);
      if (onRefreshUsers) onRefreshUsers();
    } catch (err: any) {
      showToast(err.message || 'Lỗi cập nhật tài khoản', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Account Active / Locked status quickly
  const handleToggleStatus = async (user: User) => {
    if (user.username === 'admin') {
      showToast('Không thể khóa tài khoản Quản trị viên cấp cao (admin)', 'error');
      return;
    }

    const newStatus = user.status === 'HOẠT_ĐỘNG' ? 'BỊ_KHÓA' : 'HOẠT_ĐỘNG';
    try {
      const res = await api.updateUser(user.id, { status: newStatus });
      showToast(`Đã ${newStatus === 'HOẠT_ĐỘNG' ? 'mở khóa' : 'khóa'} tài khoản ${user.username}`);
      if (onRefreshUsers) onRefreshUsers();
    } catch (err: any) {
      showToast(err.message || 'Lỗi thay đổi trạng thái tài khoản', 'error');
    }
  };

  // Submit Admin Reset Password
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdUser) return;
    if (!newPassword || newPassword.length < 6) {
      showToast('Mật khẩu mới phải từ 6 ký tự trở lên', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Xác nhận mật khẩu mới không khớp', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.resetUserPassword(resetPwdUser.id, newPassword);
      showToast(res.message || `Đã đặt lại mật khẩu cho tài khoản ${resetPwdUser.username}`);
      setResetPwdUser(null);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      showToast(err.message || 'Lỗi đặt lại mật khẩu', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Personal Password Change
  const handlePersonalPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!oldPersonalPwd) {
      showToast('Vui lòng nhập mật khẩu hiện tại', 'error');
      return;
    }
    if (!newPersonalPwd || newPersonalPwd.length < 6) {
      showToast('Mật khẩu mới phải tối thiểu 6 ký tự', 'error');
      return;
    }
    if (newPersonalPwd !== confirmPersonalPwd) {
      showToast('Mật khẩu mới và Xác nhận mật khẩu không trùng khớp', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.changePassword(currentUser.id, oldPersonalPwd, newPersonalPwd);
      showToast(res.message || 'Đổi mật khẩu cá nhân thành công!');
      setShowPersonalPasswordModal(false);
      setOldPersonalPwd('');
      setNewPersonalPwd('');
      setConfirmPersonalPwd('');
    } catch (err: any) {
      showToast(err.message || 'Mật khẩu hiện tại không chính xác', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Delete User
  const handleDeleteSubmit = async () => {
    if (!deleteUser) return;
    if (deleteUser.username === 'admin') {
      showToast('Không thể xóa tài khoản Quản trị hệ thống cấp cao (admin)', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.deleteUser(deleteUser.id);
      showToast(res.message || `Đã xóa tài khoản ${deleteUser.username}`);
      setDeleteUser(null);
      if (onRefreshUsers) onRefreshUsers();
    } catch (err: any) {
      showToast(err.message || 'Lỗi xóa tài khoản', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Generate random strong password
  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pwd = 'Mttq@';
    for (let i = 0; i < 4; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  // Calculate stats
  const totalUsersCount = users.length;
  const activeUsersCount = users.filter(u => u.status === 'HOẠT_ĐỘNG').length;
  const lockedUsersCount = users.filter(u => u.status === 'BỊ_KHÓA').length;
  const adminLeaderCount = users.filter(u => u.role === 'ADMIN' || u.role === 'LEADER').length;

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Toast Notice */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-xs font-bold transition-all ${
          toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sky-600" />
            QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG & PHÂN QUYỀN TRUY CẬP (RBAC)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tạo tài khoản mới, phân quyền vai trò, khóa/mở khóa tài khoản, đặt lại mật khẩu và quản lý ma trận truy cập hệ thống
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Tab Switcher */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setActiveTab('USERS')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'USERS'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" /> Danh sách Tài khoản ({totalUsersCount})
            </button>
            <button
              onClick={() => setActiveTab('RBAC_MATRIX')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'RBAC_MATRIX'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Sliders className="w-4 h-4" /> Ma trận Phân quyền
            </button>
          </div>

          {/* Action Buttons */}
          <button
            onClick={() => setShowPersonalPasswordModal(true)}
            className="px-3.5 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow transition flex items-center gap-1.5"
            title="Đổi mật khẩu tài khoản đang đăng nhập"
          >
            <Key className="w-4 h-4" /> Đổi mật khẩu cá nhân
          </button>

          <button
            onClick={handleOpenCreate}
            className="px-3.5 py-1.5 text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Tạo tài khoản mới
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-sky-50 dark:bg-sky-950/50 rounded-xl text-sky-600">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500">TỔNG TÀI KHOẢN</div>
            <div className="text-xl font-black text-slate-900 dark:text-slate-100">{totalUsersCount}</div>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500">ĐANG HOẠT ĐỘNG</div>
            <div className="text-xl font-black text-emerald-600">{activeUsersCount}</div>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-rose-50 dark:bg-rose-950/50 rounded-xl text-rose-600">
            <UserX className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500">ĐANG BỊ KHÓA</div>
            <div className="text-xl font-black text-rose-600">{lockedUsersCount}</div>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-purple-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500">LÃNH ĐẠO & ADMIN</div>
            <div className="text-xl font-black text-purple-600">{adminLeaderCount}</div>
          </div>
        </div>
      </div>

      {activeTab === 'USERS' && (
        <div className="space-y-4">
          {/* Filters & Search Bar */}
          <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Tìm kiếm tài khoản, họ tên, email, đơn vị công tác..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* Filter Selects */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-bold text-slate-600 dark:text-slate-400">Vai trò:</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
                >
                  <option value="ALL">-- Tất cả Vai trò --</option>
                  <option value="ADMIN">ADMIN - Quản trị hệ thống</option>
                  <option value="LEADER">LEADER - Lãnh đạo Ban Thường trực</option>
                  <option value="OFFICE">OFFICE - Chuyên viên Tổ chức</option>
                  <option value="DEPT_HEAD">DEPT_HEAD - Trưởng ban</option>
                  <option value="EMPLOYEE">EMPLOYEE - Cán bộ chuyên viên</option>
                </select>
              </div>

              <div className="flex items-center gap-1">
                <span className="font-bold text-slate-600 dark:text-slate-400">Trạng thái:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
                >
                  <option value="ALL">-- Tất cả Trạng thái --</option>
                  <option value="HOẠT_ĐỘNG">Hoạt động</option>
                  <option value="BỊ_KHÓA">Bị khóa</option>
                </select>
              </div>

              {onRefreshUsers && (
                <button
                  onClick={onRefreshUsers}
                  className="p-2 text-slate-500 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                  title="Tải lại danh sách tài khoản"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* User Accounts Data Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                    <th className="p-3">Tên tài khoản (Username)</th>
                    <th className="p-3">Họ và tên người sử dụng</th>
                    <th className="p-3">Email công vụ</th>
                    <th className="p-3">Đơn vị công tác</th>
                    <th className="p-3">Vai trò hệ thống (Role)</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3 text-right">Thao tác Quản trị</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">
                        Không tìm thấy tài khoản người dùng nào phù hợp với bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const isSelf = currentUser?.username === u.username;
                      const isMasterAdmin = u.username === 'admin';

                      return (
                        <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                          <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400">
                            {u.username}
                            {isSelf && (
                              <span className="ml-1.5 px-1.5 py-0.5 text-[9px] bg-sky-100 text-sky-800 font-bold rounded">
                                (Tôi)
                              </span>
                            )}
                          </td>
                          <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                            {u.fullName}
                          </td>
                          <td className="p-3 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                            {u.email}
                          </td>
                          <td className="p-3 text-slate-700 dark:text-slate-300">
                            {u.departmentName || 'Chưa gán đơn vị'}
                          </td>
                          <td className="p-3">
                            {getRoleBadge(u.role)}
                          </td>
                          <td className="p-3">
                            {u.status === 'HOẠT_ĐỘNG' ? (
                              <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-md inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Hoạt động
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 text-[10px] font-bold bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-md inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Bị khóa
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {/* Edit User Button */}
                              <button
                                onClick={() => handleOpenEdit(u)}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/50 rounded-lg transition"
                                title="Chỉnh sửa thông tin tài khoản"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Reset Password Button */}
                              <button
                                onClick={() => {
                                  setResetPwdUser(u);
                                  const defaultPwd = generateRandomPassword();
                                  setNewPassword(defaultPwd);
                                  setConfirmPassword(defaultPwd);
                                }}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-lg transition"
                                title="Đặt lại mật khẩu cho tài khoản này"
                              >
                                <Key className="w-3.5 h-3.5" />
                              </button>

                              {/* Lock / Unlock Toggle Button */}
                              <button
                                onClick={() => handleToggleStatus(u)}
                                disabled={isMasterAdmin}
                                className={`p-1.5 rounded-lg transition ${
                                  isMasterAdmin
                                    ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                                    : u.status === 'HOẠT_ĐỘNG'
                                    ? 'text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                                    : 'text-rose-600 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                                }`}
                                title={u.status === 'HOẠT_ĐỘNG' ? 'Tạm khóa tài khoản' : 'Mở khóa tài khoản'}
                              >
                                {u.status === 'HOẠT_ĐỘNG' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                              </button>

                              {/* Delete Account Button */}
                              <button
                                onClick={() => setDeleteUser(u)}
                                disabled={isMasterAdmin || isSelf}
                                className={`p-1.5 rounded-lg transition ${
                                  isMasterAdmin || isSelf
                                    ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                                    : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                                }`}
                                title={isMasterAdmin ? 'Không thể xóa admin chính' : 'Xóa tài khoản vĩnh viễn'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RBAC PERMISSION MATRIX TAB */}
      {activeTab === 'RBAC_MATRIX' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              MA TRẬN QUYỀN TRUY CẬP THEO VAI TRÒ (RBAC MATRIX)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Quyền hạn hệ thống được phân định rõ ràng nhằm đảm bảo an toàn thông tin nhân sự và bảo mật chính trị nội bộ
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3 border border-slate-200 dark:border-slate-700">Chức năng / Phân hệ</th>
                  <th className="p-3 border border-slate-200 dark:border-slate-700 text-center text-purple-700 dark:text-purple-400">ADMIN (Quản trị)</th>
                  <th className="p-3 border border-slate-200 dark:border-slate-700 text-center text-rose-700 dark:text-rose-400">LEADER (Lãnh đạo BTT)</th>
                  <th className="p-3 border border-slate-200 dark:border-slate-700 text-center text-sky-700 dark:text-sky-400">OFFICE (Tổ chức - Văn phòng)</th>
                  <th className="p-3 border border-slate-200 dark:border-slate-700 text-center text-amber-700 dark:text-amber-400">DEPT_HEAD (Trưởng ban)</th>
                  <th className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-700 dark:text-slate-300">EMPLOYEE (Cán bộ cá nhân)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="p-3 font-semibold border border-slate-200 dark:border-slate-700">Hồ sơ Cán bộ (Thêm, Sửa, Xóa, Tra cứu)</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Toàn quyền</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Xem toàn tỉnh</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Quản lý toàn bộ</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-amber-600 font-medium">Xem trong Ban</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-500 font-medium">Chỉ xem HS cá nhân</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold border border-slate-200 dark:border-slate-700">Tổ chức Bộ máy & Đơn vị</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Toàn quyền</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Xem chỉ đạo</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Quản lý danh mục</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-400">Chỉ xem</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-400">Chỉ xem</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold border border-slate-200 dark:border-slate-700">Duyệt Đơn Nghỉ phép & Đề xuất</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Toàn quyền</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-rose-600 font-bold">Phê duyệt cấp BTT</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-sky-600 font-bold">Xử lý tổng hợp</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-amber-600 font-bold">Duyệt cấp Ban</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-600">Gửi đơn cá nhân</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold border border-slate-200 dark:border-slate-700">Nhiệm vụ & Đánh giá xếp loại</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-emerald-600 font-bold">Toàn quyền</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-rose-600 font-bold">Chấm điểm & Phê duyệt</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-sky-600 font-bold">Tổng hợp kết quả</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-amber-600 font-bold">Chấm điểm CB thuộc Ban</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-600">Tự đánh giá / Báo cáo</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold border border-slate-200 dark:border-slate-700">Tài khoản & Nhật ký Hệ thống (Audit Log)</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-purple-600 font-extrabold">Toàn quyền Admin</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-400">Chỉ xem Log</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-400">Không truy cập</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-400">Không truy cập</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 text-center text-slate-400">Không truy cập</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE USER MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-sky-600" />
                TẠO TÀI KHOẢN NGƯỜI DÙNG MỚI
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4 overflow-y-auto text-xs flex-1">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Tên đăng nhập (Username) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: nguyenvana"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().trim() })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sky-700 dark:text-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Họ và tên người sử dụng <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email công vụ (@mttq.dienbien.gov.vn)
                </label>
                <input
                  type="email"
                  placeholder="nguyenvana@mttq.dienbien.gov.vn"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Vai trò hệ thống (Role)
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as RoleType })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sky-700 dark:text-sky-400 focus:outline-none"
                  >
                    <option value="EMPLOYEE">EMPLOYEE - Cán bộ chuyên viên</option>
                    <option value="DEPT_HEAD">DEPT_HEAD - Trưởng ban chuyên môn</option>
                    <option value="OFFICE">OFFICE - Chuyên viên Tổ chức</option>
                    <option value="LEADER">LEADER - Lãnh đạo Ban Thường trực</option>
                    <option value="ADMIN">ADMIN - Quản trị hệ thống</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Đơn vị công tác
                  </label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="">-- Chọn đơn vị --</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Linked Employee */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Liên kết Hồ sơ Cán bộ (Tùy chọn)
                </label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => {
                    const empId = e.target.value;
                    const emp = employees.find(x => x.id === empId);
                    setFormData({
                      ...formData,
                      employeeId: empId,
                      fullName: emp ? emp.fullName : formData.fullName,
                      email: emp?.contact?.workEmail ? emp.contact.workEmail : formData.email,
                      departmentId: emp?.work?.departmentId ? emp.work.departmentId : formData.departmentId
                    });
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="">-- Chưa liên kết cán bộ cụ thể --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.code} - {e.work.position})</option>
                  ))}
                </select>
              </div>

              {/* Password Initial */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    Mật khẩu khởi tạo
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, password: generateRandomPassword() })}
                    className="text-[11px] font-bold text-sky-600 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> Ngẫu nhiên
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPasswordText ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-3 pr-10 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordText(!showPasswordText)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Status selection */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Trạng thái tài khoản
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="HOẠT_ĐỘNG"
                      checked={formData.status === 'HOẠT_ĐỘNG'}
                      onChange={() => setFormData({ ...formData, status: 'HOẠT_ĐỘNG' })}
                      className="text-sky-600 focus:ring-sky-500"
                    />
                    <span className="font-semibold text-emerald-600">Hoạt động (Cho phép đăng nhập)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="BỊ_KHÓA"
                      checked={formData.status === 'BỊ_KHÓA'}
                      onChange={() => setFormData({ ...formData, status: 'BỊ_KHÓA' })}
                      className="text-rose-600 focus:ring-rose-500"
                    />
                    <span className="font-semibold text-rose-600">Bị khóa (Chặn đăng nhập)</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition"
                >
                  {submitting ? 'Đang tạo...' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT USER MODAL */}
      {editUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-sky-600" />
                CẬP NHẬT TÀI KHOẢN: <span className="text-sky-600 font-mono">{editUser.username}</span>
              </h3>
              <button onClick={() => setEditUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4 overflow-y-auto text-xs flex-1">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Tên đăng nhập (Username)
                </label>
                <input
                  type="text"
                  disabled
                  value={formData.username}
                  className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Họ và tên người sử dụng
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email công vụ
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Vai trò hệ thống (Role)
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as RoleType })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sky-700 dark:text-sky-400 focus:outline-none"
                  >
                    <option value="EMPLOYEE">EMPLOYEE - Cán bộ chuyên viên</option>
                    <option value="DEPT_HEAD">DEPT_HEAD - Trưởng ban chuyên môn</option>
                    <option value="OFFICE">OFFICE - Chuyên viên Tổ chức</option>
                    <option value="LEADER">LEADER - Lãnh đạo Ban Thường trực</option>
                    <option value="ADMIN">ADMIN - Quản trị hệ thống</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Đơn vị công tác
                  </label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="">-- Chọn đơn vị --</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Liên kết Hồ sơ Cán bộ
                </label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="">-- Không liên kết --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Trạng thái tài khoản
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="editStatus"
                      value="HOẠT_ĐỘNG"
                      checked={formData.status === 'HOẠT_ĐỘNG'}
                      onChange={() => setFormData({ ...formData, status: 'HOẠT_ĐỘNG' })}
                      className="text-sky-600 focus:ring-sky-500"
                    />
                    <span className="font-semibold text-emerald-600">Hoạt động</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="editStatus"
                      value="BỊ_KHÓA"
                      disabled={editUser.username === 'admin'}
                      checked={formData.status === 'BỊ_KHÓA'}
                      onChange={() => setFormData({ ...formData, status: 'BỊ_KHÓA' })}
                      className="text-rose-600 focus:ring-rose-500"
                    />
                    <span className="font-semibold text-rose-600">Bị khóa</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditUser(null)}
                  className="px-4 py-2 font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition"
                >
                  {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADMIN RESET PASSWORD MODAL */}
      {resetPwdUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-amber-50 dark:bg-amber-950/30">
              <h3 className="font-bold text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-600" />
                ĐẶT LẠI MẬT KHẨU TÀI KHOẢN
              </h3>
              <button onClick={() => setResetPwdUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1">
                <div>Tài khoản: <strong className="font-mono text-sky-600">{resetPwdUser.username}</strong></div>
                <div>Chủ tài khoản: <strong className="text-slate-800 dark:text-slate-200">{resetPwdUser.fullName}</strong></div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block font-bold text-slate-700 dark:text-slate-300">
                    Mật khẩu mới
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const pwd = generateRandomPassword();
                      setNewPassword(pwd);
                      setConfirmPassword(pwd);
                    }}
                    className="text-[11px] font-bold text-sky-600 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> Tạo MK ngẫu nhiên
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Xác nhận mật khẩu mới
                </label>
                <input
                  type="text"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-amber-800 dark:text-amber-300 text-[11px] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>Mật khẩu mới sẽ có hiệu lực ngay lập tức. Hãy cung cấp mật khẩu này cho người sử dụng qua kênh bảo mật.</span>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetPwdUser(null)}
                  className="px-4 py-2 font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 font-bold bg-amber-600 hover:bg-amber-500 text-white rounded-xl shadow transition"
                >
                  {submitting ? 'Đang xử lý...' : 'Xác nhận Đặt lại mật khẩu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: PERSONAL PASSWORD CHANGE MODAL */}
      {showPersonalPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-sky-50 dark:bg-sky-950/30">
              <h3 className="font-bold text-sm text-sky-800 dark:text-sky-300 flex items-center gap-2">
                <Key className="w-4 h-4 text-sky-600" />
                ĐỔI MẬT KHẨU TÀI KHOẢN CÁ NHÂN
              </h3>
              <button onClick={() => setShowPersonalPasswordModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePersonalPasswordSubmit} className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-300">
                Đang đổi mật khẩu cho tài khoản: <strong className="font-mono text-sky-600">{currentUser?.username}</strong>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Mật khẩu hiện tại <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu đang dùng..."
                  value={oldPersonalPwd}
                  onChange={(e) => setOldPersonalPwd(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="Tối thiểu 6 ký tự..."
                  value={newPersonalPwd}
                  onChange={(e) => setNewPersonalPwd(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Xác nhận mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="Nhập lại mật khẩu mới..."
                  value={confirmPersonalPwd}
                  onChange={(e) => setConfirmPersonalPwd(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPersonalPasswordModal(false)}
                  className="px-4 py-2 font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition"
                >
                  {submitting ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: DELETE USER CONFIRMATION MODAL */}
      {deleteUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden p-5 space-y-4 text-xs">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/50 rounded-xl">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">XÁC NHẬN XÓA TÀI KHOẢN</h3>
                <p className="text-slate-500">Hành động này không thể hoàn tác!</p>
              </div>
            </div>

            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản <strong className="font-mono text-rose-600">{deleteUser.username}</strong> ({deleteUser.fullName}) ra khỏi hệ thống?
            </p>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteUser(null)}
                className="px-4 py-2 font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleDeleteSubmit}
                disabled={submitting}
                className="px-4 py-2 font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow transition"
              >
                {submitting ? 'Đang xóa...' : 'Xác nhận Xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
