import React, { useState, useEffect } from 'react';
import { api } from './api';
import {
  Employee,
  Department,
  User,
  EmploymentContract,
  LeaveRequest,
  Task,
  EmployeeEvaluation,
  CategoryItem,
  NotificationItem,
  AuditLog,
  SystemSettings,
  ProfileUpdateRequest
} from './types';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './pages/LoginPage';
import { DashboardView } from './components/DashboardView';
import { EmployeeListView } from './components/EmployeeListView';
import { EmployeeDetailModal } from './components/EmployeeDetailModal';
import { EmployeeFormModal } from './components/EmployeeFormModal';
import { CVPrintModal } from './components/CVPrintModal';
import { DepartmentsView } from './components/DepartmentsView';
import { ContractsView } from './components/ContractsView';
import { AttendanceView } from './components/AttendanceView';
import { LeavesView } from './components/LeavesView';
import { TasksView } from './components/TasksView';
import { EvaluationsView } from './components/EvaluationsView';
import { AppointmentsView } from './components/AppointmentsView';
import { ProfileRequestsView } from './components/ProfileRequestsView';
import { ReportsView } from './components/ReportsView';
import { RewardsView } from './components/RewardsView';
import { TrainingView } from './components/TrainingView';
import { NotificationsView } from './components/NotificationsView';
import { CategoriesView } from './components/CategoriesView';
import { UsersRolesView } from './components/UsersRolesView';
import { AuditLogsView } from './components/AuditLogsView';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { LogoChangeModal } from './components/LogoChangeModal';
import { downloadCSV, formatDate } from './utils/helpers';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mttq_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');

  // Domain state
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [contracts, setContracts] = useState<EmploymentContract[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [evaluations, setEvaluations] = useState<EmployeeEvaluation[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [profileRequests, setProfileRequests] = useState<ProfileUpdateRequest[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    agencyName: 'ỦY BAN MẶT TRẬN TỔ QUỐC VIỆT NAM TỈNH ĐIỆN BIÊN',
    fontSizeScale: 100,
    themeMode: 'light',
    retirementAgeMale: 62,
    retirementAgeFemale: 60
  });

  const [loading, setLoading] = useState(true);

  // Modals
  const [detailEmp, setDetailEmp] = useState<Employee | null>(null);
  const [editEmp, setEditEmp] = useState<Employee | null>(null);
  const [isAddingEmp, setIsAddingEmp] = useState(false);
  const [printEmp, setPrintEmp] = useState<Employee | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showLogoModal, setShowLogoModal] = useState(false);

  // Load All Data from Express Backend API
  const loadBackendData = async () => {
    try {
      setLoading(true);
      const [
        empRes,
        deptRes,
        contractRes,
        leaveRes,
        taskRes,
        evalRes,
        catRes,
        notifRes,
        auditRes,
        settRes,
        reqRes,
        userRes
      ] = await Promise.all([
        api.getEmployees(),
        api.getDepartments(),
        api.getContracts(),
        api.getLeaves(),
        api.getTasks(),
        api.getEvaluations(),
        api.getCategories(),
        api.getNotifications(),
        api.getAuditLogs(),
        api.getSettings(),
        api.getProfileRequests(),
        api.getUsers()
      ]);

      setEmployees(empRes.data || []);
      setDepartments(deptRes.data || []);
      setContracts(contractRes.data || []);
      setLeaves(leaveRes.data || []);
      setTasks(taskRes.data || []);
      setEvaluations(evalRes.data || []);
      setCategories(catRes.data || []);
      setNotifications(notifRes.data || []);
      setAuditLogs(auditRes.data || []);
      setUsers(userRes.data || []);
      if (settRes.data) setSettings(settRes.data);
      setProfileRequests(reqRes.data || []);
    } catch (err) {
      console.error('Lỗi kết nối dữ liệu máy chủ:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadBackendData();
    }
  }, [currentUser]);

  // Handle Login
  const handleLoginSubmit = async (username: string, pass: string) => {
    const res = await api.login(username, pass);
    if (res.data && res.data.user) {
      setCurrentUser(res.data.user);
      localStorage.setItem('mttq_user', JSON.stringify(res.data.user));
    }
    return res.data;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mttq_user');
  };

  // Employee CRUD handlers
  const handleSaveEmployee = async (data: Partial<Employee>) => {
    try {
      if (data.id) {
        const res = await api.updateEmployee(data.id, data);
        setEmployees(prev => prev.map(e => e.id === data.id ? res.data : e));
      } else {
        const res = await api.createEmployee(data);
        setEmployees(prev => [res.data, ...prev]);
      }
      setEditEmp(null);
      setIsAddingEmp(false);
    } catch (err: any) {
      alert(`Lỗi lưu hồ sơ: ${err.message}`);
    }
  };

  const handleUpdateEmployee = async (updatedEmp: Employee) => {
    try {
      const res = await api.updateEmployee(updatedEmp.id, updatedEmp);
      setEmployees(prev => prev.map(e => e.id === updatedEmp.id ? res.data : e));
    } catch (err: any) {
      alert(`Lỗi cập nhật cán bộ: ${err.message}`);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    try {
      await api.deleteEmployee(id);
      setEmployees(prev => prev.filter(e => e.id !== id));
    } catch (err: any) {
      alert(`Lỗi xóa hồ sơ: ${err.message}`);
    }
  };

  const handleExportExcelAll = () => {
    const rows = [
      ['STT', 'Mã CB', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Số CCCD', 'Đơn vị công tác', 'Chức vụ', 'Trình độ CM', 'Lý luận chính trị', 'Loại biên chế', 'Số ĐT', 'Email'],
      ...employees.map((e, idx) => [
        String(idx + 1),
        e.code,
        e.fullName,
        formatDate(e.dob),
        e.gender,
        e.idCardNo,
        e.work.departmentName,
        e.work.position,
        e.education?.highestQualification || '',
        e.education?.politicalTheory || '',
        e.work.employmentType,
        e.contact.phone,
        e.contact.workEmail
      ])
    ];
    downloadCSV(`Danh_sach_can_bo_MTTQ_DienBien_${new Date().toISOString().split('T')[0]}.csv`, rows);
  };

  const handleImportExcel = async (imported: Employee[]) => {
    for (const emp of imported) {
      try {
        await api.createEmployee(emp);
      } catch (e) {
        console.error(e);
      }
    }
    loadBackendData();
  };

  // Department CRUD
  const handleAddDepartment = async (dept: Partial<Department>) => {
    const res = await api.createDepartment(dept);
    setDepartments(prev => [...prev, res.data]);
  };

  const handleUpdateDepartment = async (id: string, dept: Partial<Department>) => {
    const res = await api.updateDepartment(id, dept);
    setDepartments(prev => prev.map(d => d.id === id ? res.data : d));
  };

  // Contracts
  const handleCreateContract = async (ct: Partial<EmploymentContract>) => {
    const res = await api.createContract(ct);
    setContracts(prev => [res.data, ...prev]);
  };

  const handleUpdateContract = async (id: string, ct: Partial<EmploymentContract>) => {
    const res = await api.updateContract(id, ct);
    setContracts(prev => prev.map(c => c.id === id ? res.data : c));
  };

  const handleDeleteContract = async (id: string) => {
    await api.deleteContract(id);
    setContracts(prev => prev.filter(c => c.id !== id));
  };

  // Leaves
  const handleCreateLeave = async (leave: Partial<LeaveRequest>) => {
    const res = await api.createLeave(leave);
    setLeaves(prev => [res.data, ...prev]);
  };

  const handleApproveLeave = async (id: string, status: string, opinion: string) => {
    const res = await api.approveLeave(id, status, opinion, currentUser?.fullName);
    setLeaves(prev => prev.map(l => l.id === id ? res.data : l));
  };

  // Tasks
  const handleCreateTask = async (task: Partial<Task>) => {
    const res = await api.createTask(task);
    setTasks(prev => [res.data, ...prev]);
  };

  const handleUpdateTask = async (id: string, task: Partial<Task>) => {
    const res = await api.updateTask(id, task);
    setTasks(prev => prev.map(t => t.id === id ? res.data : t));
  };

  // Evaluations
  const handleCreateEvaluation = async (ev: Partial<EmployeeEvaluation>) => {
    const res = await api.createEvaluation(ev);
    setEvaluations(prev => [res.data, ...prev]);
  };

  const handleUpdateEvaluation = async (id: string, ev: Partial<EmployeeEvaluation>) => {
    const res = await api.updateEvaluation(id, ev);
    setEvaluations(prev => prev.map(item => item.id === id ? res.data : item));
  };

  const handleDeleteEvaluation = async (id: string) => {
    await api.deleteEvaluation(id);
    setEvaluations(prev => prev.filter(item => item.id !== id));
  };

  // Profile Requests Review
  const handleReviewProfileRequest = async (id: string, status: string, rejectionReason?: string) => {
    const res = await api.reviewProfileRequest(id, status, rejectionReason, currentUser?.fullName);
    setProfileRequests(prev => prev.map(r => r.id === id ? res.data : r));
  };

  // Categories
  const handleCreateCategory = async (cat: Partial<CategoryItem>) => {
    const res = await api.createCategory(cat);
    setCategories(prev => [...prev, res.data]);
  };

  // Notifications read
  const handleMarkNotifRead = async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  // System Settings update
  const handleUpdateSettings = async (s: Partial<SystemSettings>) => {
    const newSett = { ...settings, ...s };
    setSettings(newSett);
    await api.updateSettings(s);
  };

  // Reset seed
  const handleResetSeed = async () => {
    await api.resetDataSeed();
    loadBackendData();
  };

  // Password Change
  const handleChangePassword = async (userId: string, oldP: string, newP: string) => {
    await api.changePassword(userId, oldP, newP);
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={(u) => setCurrentUser(u)} onLoginSubmit={handleLoginSubmit} />;
  }

  const counts = {
    employees: employees.length,
    contractsWarning: contracts.filter(c => c.status === 'SẮP_HẾT_HẠN').length,
    leavesPending: leaves.filter(l => l.status === 'CHỜ_PHÊ_DUYỆT').length,
    profileRequestsPending: profileRequests.filter(r => r.status === 'CHỜ_DUYỆT').length,
  };

  return (
    <div
      className={`min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-all ${
        settings.themeMode === 'dark' ? 'dark' : ''
      }`}
      style={{ fontSize: `${settings.fontSizeScale}%` }}
    >
      {/* Top Header */}
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotifRead}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenChangePassword={() => setShowPasswordModal(true)}
        onOpenLogoModal={() => setShowLogoModal(true)}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activeModule={activeModule}
        onNavigate={(mod) => setActiveModule(mod)}
        globalSearch={globalSearch}
        setGlobalSearch={setGlobalSearch}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Drawer Navigation */}
        <Sidebar
          activeModule={activeModule}
          onNavigate={(mod) => setActiveModule(mod)}
          isOpen={sidebarOpen}
          counts={counts}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full p-12 text-slate-500 font-semibold text-xs animate-pulse">
              Đang tải dữ liệu nhân sự Ủy ban MTTQ Tỉnh Điện Biên...
            </div>
          ) : (
            <>
              {activeModule === 'dashboard' && (
                <DashboardView
                  employees={employees}
                  departments={departments}
                  contracts={contracts}
                  leaves={leaves}
                  onNavigate={(mod) => setActiveModule(mod)}
                />
              )}

              {activeModule === 'employees' && (
                <EmployeeListView
                  employees={employees}
                  departments={departments}
                  onViewEmployee={(emp) => setDetailEmp(emp)}
                  onEditEmployee={(emp) => setEditEmp(emp)}
                  onDeleteEmployee={handleDeleteEmployee}
                  onAddEmployee={() => setIsAddingEmp(true)}
                  onExportExcel={handleExportExcelAll}
                  onImportExcel={handleImportExcel}
                  onPrintCV={(emp) => setPrintEmp(emp)}
                />
              )}

              {activeModule === 'departments' && (
                <DepartmentsView
                  departments={departments}
                  employees={employees}
                  onAddDepartment={handleAddDepartment}
                  onUpdateDepartment={handleUpdateDepartment}
                />
              )}

              {activeModule === 'contracts' && (
                <ContractsView
                  contracts={contracts}
                  employees={employees}
                  onCreateContract={handleCreateContract}
                  onUpdateContract={handleUpdateContract}
                  onDeleteContract={handleDeleteContract}
                />
              )}

              {activeModule === 'attendance' && (
                <AttendanceView employees={employees} />
              )}

              {activeModule === 'leaves' && (
                <LeavesView
                  leaves={leaves}
                  employees={employees}
                  onCreateLeave={handleCreateLeave}
                  onApproveLeave={handleApproveLeave}
                  currentUserRole={currentUser.role}
                />
              )}

              {activeModule === 'tasks' && (
                <TasksView
                  tasks={tasks}
                  employees={employees}
                  onCreateTask={handleCreateTask}
                  onUpdateTask={handleUpdateTask}
                />
              )}

              {activeModule === 'evaluations' && (
                <EvaluationsView
                  evaluations={evaluations}
                  employees={employees}
                  onCreateEvaluation={handleCreateEvaluation}
                  onUpdateEvaluation={handleUpdateEvaluation}
                  onDeleteEvaluation={handleDeleteEvaluation}
                />
              )}

              {activeModule === 'appointments' && (
                <AppointmentsView employees={employees} />
              )}

              {activeModule === 'profile-requests' && (
                <ProfileRequestsView
                  requests={profileRequests}
                  onReviewRequest={handleReviewProfileRequest}
                  currentUserRole={currentUser.role}
                />
              )}

              {activeModule === 'reports' && (
                <ReportsView employees={employees} departments={departments} evaluations={evaluations} />
              )}

              {activeModule === 'notifications' && (
                <NotificationsView notifications={notifications} onMarkRead={handleMarkNotifRead} />
              )}

              {activeModule === 'categories' && (
                <CategoriesView categories={categories} onCreateCategory={handleCreateCategory} />
              )}

              {activeModule === 'users-roles' && (
                <UsersRolesView
                  currentUser={currentUser}
                  departments={departments}
                  employees={employees}
                  users={users}
                  onRefreshUsers={async () => {
                    const res = await api.getUsers();
                    if (res.data) setUsers(res.data);
                  }}
                />
              )}

              {activeModule === 'audit-logs' && (
                <AuditLogsView
                  auditLogs={auditLogs}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onResetSeed={handleResetSeed}
                  onOpenLogoModal={() => setShowLogoModal(true)}
                />
              )}

              {activeModule === 'training' && (
                <TrainingView employees={employees} onUpdateEmployee={handleUpdateEmployee} />
              )}

              {activeModule === 'rewards' && (
                <RewardsView employees={employees} onUpdateEmployee={handleUpdateEmployee} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Global Modals */}
      {detailEmp && (
        <EmployeeDetailModal
          employee={detailEmp}
          onClose={() => setDetailEmp(null)}
          onEdit={(emp) => setEditEmp(emp)}
          currentUserRole={currentUser.role}
          onPrintCV={(emp) => setPrintEmp(emp)}
        />
      )}

      {(editEmp || isAddingEmp) && (
        <EmployeeFormModal
          employee={editEmp}
          departments={departments}
          onClose={() => { setEditEmp(null); setIsAddingEmp(false); }}
          onSave={handleSaveEmployee}
          existingEmployees={employees}
        />
      )}

      {printEmp && (
        <CVPrintModal employee={printEmp} onClose={() => setPrintEmp(null)} />
      )}

      {showPasswordModal && (
        <ChangePasswordModal
          userId={currentUser.id}
          onClose={() => setShowPasswordModal(false)}
          onChangePassword={handleChangePassword}
        />
      )}

      {showLogoModal && (
        <LogoChangeModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setShowLogoModal(false)}
        />
      )}
    </div>
  );
};
