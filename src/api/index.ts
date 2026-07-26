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
} from '../types';

const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json.message || 'Lỗi kết nối máy chủ');
  }
  return json;
}

export const api = {
  // Auth
  login: (username: string, password: string) => 
    fetchJson<{ success: boolean; data: { user: User; token: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  changePassword: (userId: string, oldPassword: string, newPassword: string) =>
    fetchJson<{ success: boolean; message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ userId, oldPassword, newPassword }),
    }),

  // Settings
  getSettings: () => fetchJson<{ success: boolean; data: SystemSettings }>('/settings'),
  updateSettings: (settings: Partial<SystemSettings>) =>
    fetchJson<{ success: boolean; message: string; data: SystemSettings }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  // Employees
  getEmployees: (params?: { search?: string; departmentId?: string; employmentType?: string; workStatus?: string; gender?: string; page?: number; pageSize?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.departmentId) q.append('departmentId', params.departmentId);
    if (params?.employmentType) q.append('employmentType', params.employmentType);
    if (params?.workStatus) q.append('workStatus', params.workStatus);
    if (params?.gender) q.append('gender', params.gender);
    if (params?.page) q.append('page', params.page.toString());
    if (params?.pageSize) q.append('pageSize', params.pageSize.toString());
    return fetchJson<{ success: boolean; data: Employee[]; meta: { total: number } }>(`/employees?${q.toString()}`);
  },

  getEmployeeById: (id: string) => fetchJson<{ success: boolean; data: Employee }>(`/employees/${id}`),

  createEmployee: (data: Partial<Employee>) =>
    fetchJson<{ success: boolean; message: string; data: Employee }>('/employees', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEmployee: (id: string, data: Partial<Employee>) =>
    fetchJson<{ success: boolean; message: string; data: Employee }>(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteEmployee: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/employees/${id}`, {
      method: 'DELETE',
    }),

  // Departments
  getDepartments: () => fetchJson<{ success: boolean; data: Department[] }>('/departments'),
  createDepartment: (dept: Partial<Department>) =>
    fetchJson<{ success: boolean; message: string; data: Department }>('/departments', {
      method: 'POST',
      body: JSON.stringify(dept),
    }),
  updateDepartment: (id: string, dept: Partial<Department>) =>
    fetchJson<{ success: boolean; message: string; data: Department }>(`/departments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dept),
    }),

  // Contracts
  getContracts: () => fetchJson<{ success: boolean; data: EmploymentContract[] }>('/contracts'),
  createContract: (ct: Partial<EmploymentContract>) =>
    fetchJson<{ success: boolean; message: string; data: EmploymentContract }>('/contracts', {
      method: 'POST',
      body: JSON.stringify(ct),
    }),
  updateContract: (id: string, ct: Partial<EmploymentContract>) =>
    fetchJson<{ success: boolean; message: string; data: EmploymentContract }>(`/contracts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(ct),
    }),
  deleteContract: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/contracts/${id}`, {
      method: 'DELETE',
    }),

  // Leaves
  getLeaves: () => fetchJson<{ success: boolean; data: LeaveRequest[] }>('/leaves'),
  createLeave: (leave: Partial<LeaveRequest>) =>
    fetchJson<{ success: boolean; message: string; data: LeaveRequest }>('/leaves', {
      method: 'POST',
      body: JSON.stringify(leave),
    }),
  approveLeave: (id: string, status: string, opinion: string, approvedBy?: string) =>
    fetchJson<{ success: boolean; message: string; data: LeaveRequest }>(`/leaves/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ status, opinion, approvedBy }),
    }),

  // Tasks
  getTasks: () => fetchJson<{ success: boolean; data: Task[] }>('/tasks'),
  createTask: (task: Partial<Task>) =>
    fetchJson<{ success: boolean; message: string; data: Task }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    }),
  updateTask: (id: string, task: Partial<Task>) =>
    fetchJson<{ success: boolean; message: string; data: Task }>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(task),
    }),

  // Evaluations
  getEvaluations: () => fetchJson<{ success: boolean; data: EmployeeEvaluation[] }>('/evaluations'),
  createEvaluation: (ev: Partial<EmployeeEvaluation>) =>
    fetchJson<{ success: boolean; message: string; data: EmployeeEvaluation }>('/evaluations', {
      method: 'POST',
      body: JSON.stringify(ev),
    }),
  updateEvaluation: (id: string, ev: Partial<EmployeeEvaluation>) =>
    fetchJson<{ success: boolean; message: string; data: EmployeeEvaluation }>(`/evaluations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(ev),
    }),
  deleteEvaluation: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/evaluations/${id}`, {
      method: 'DELETE',
    }),

  // Profile Requests
  getProfileRequests: () => fetchJson<{ success: boolean; data: ProfileUpdateRequest[] }>('/profile-requests'),
  createProfileRequest: (reqData: Partial<ProfileUpdateRequest>) =>
    fetchJson<{ success: boolean; message: string; data: ProfileUpdateRequest }>('/profile-requests', {
      method: 'POST',
      body: JSON.stringify(reqData),
    }),
  reviewProfileRequest: (id: string, status: string, rejectionReason?: string, approvedBy?: string) =>
    fetchJson<{ success: boolean; message: string; data: ProfileUpdateRequest }>(`/profile-requests/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ status, rejectionReason, approvedBy }),
    }),

  // Categories
  getCategories: () => fetchJson<{ success: boolean; data: CategoryItem[] }>('/categories'),
  createCategory: (item: Partial<CategoryItem>) =>
    fetchJson<{ success: boolean; message: string; data: CategoryItem }>('/categories', {
      method: 'POST',
      body: JSON.stringify(item),
    }),

  // Notifications
  getNotifications: () => fetchJson<{ success: boolean; data: NotificationItem[] }>('/notifications'),
  markNotificationRead: (id: string) =>
    fetchJson<{ success: boolean }>(`/notifications/${id}/read`, {
      method: 'PUT',
    }),

  // Audit logs
  getAuditLogs: () => fetchJson<{ success: boolean; data: AuditLog[] }>('/audit-logs'),

  // Users CRUD
  getUsers: () => fetchJson<{ success: boolean; data: User[] }>('/users'),
  createUser: (userData: Partial<User> & { password?: string }) =>
    fetchJson<{ success: boolean; message: string; data: User }>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
  updateUser: (id: string, userData: Partial<User>) =>
    fetchJson<{ success: boolean; message: string; data: User }>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }),
  deleteUser: (id: string) =>
    fetchJson<{ success: boolean; message: string }>(`/users/${id}`, {
      method: 'DELETE',
    }),
  resetUserPassword: (id: string, newPassword?: string) =>
    fetchJson<{ success: boolean; message: string }>(`/users/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    }),

  // Reset seed
  resetDataSeed: () => fetchJson<{ success: boolean; message: string }>('/data/reset-seed', { method: 'POST' }),
};
