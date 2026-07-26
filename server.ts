import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_SETTINGS,
  INITIAL_DEPARTMENTS,
  INITIAL_USERS,
  INITIAL_EMPLOYEES,
  INITIAL_CONTRACTS,
  INITIAL_LEAVES,
  INITIAL_TASKS,
  INITIAL_EVALUATIONS,
  INITIAL_PLANNING,
  INITIAL_NOTIFICATIONS,
  INITIAL_CATEGORIES,
  INITIAL_AUDIT_LOGS
} from './src/data/initialData';
import {
  Employee,
  Department,
  User,
  EmploymentContract,
  LeaveRequest,
  Task,
  EmployeeEvaluation,
  EmployeePlanning,
  NotificationItem,
  CategoryItem,
  AuditLog,
  SystemSettings,
  ProfileUpdateRequest
} from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// File-based local persistent database store
const STORE_PATH = path.join(process.cwd(), 'data_store.json');

interface DataStore {
  settings: SystemSettings;
  departments: Department[];
  users: User[];
  employees: Employee[];
  contracts: EmploymentContract[];
  leaves: LeaveRequest[];
  tasks: Task[];
  evaluations: EmployeeEvaluation[];
  planning: EmployeePlanning[];
  notifications: NotificationItem[];
  categories: CategoryItem[];
  auditLogs: AuditLog[];
  profileRequests: ProfileUpdateRequest[];
}

function loadDataStore(): DataStore {
  if (fs.existsSync(STORE_PATH)) {
    try {
      const content = fs.readFileSync(STORE_PATH, 'utf-8');
      return JSON.parse(content);
    } catch (e) {
      console.error('Failed to read data store file, using initial state', e);
    }
  }
  const initialStore: DataStore = {
    settings: INITIAL_SETTINGS,
    departments: INITIAL_DEPARTMENTS,
    users: INITIAL_USERS,
    employees: INITIAL_EMPLOYEES,
    contracts: INITIAL_CONTRACTS,
    leaves: INITIAL_LEAVES,
    tasks: INITIAL_TASKS,
    evaluations: INITIAL_EVALUATIONS,
    planning: INITIAL_PLANNING,
    notifications: INITIAL_NOTIFICATIONS,
    categories: INITIAL_CATEGORIES,
    auditLogs: INITIAL_AUDIT_LOGS,
    profileRequests: [],
  };
  saveDataStore(initialStore);
  return initialStore;
}

function saveDataStore(data: DataStore) {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save data store file', e);
  }
}

let db = loadDataStore();

// Helper to log audit events
function logAudit(actorName: string, role: string, feature: string, action: string, result: 'THÀNH_CÔNG' | 'THẤT_BẠI' = 'THÀNH_CÔNG', reason?: string) {
  const newLog: AuditLog = {
    id: `LOG-${Date.now()}`,
    actorName,
    role,
    ipAddress: '113.160.220.15',
    device: 'Web Client',
    feature,
    action,
    result,
    reason,
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
  };
  db.auditLogs.unshift(newLog);
  saveDataStore(db);
}

// ---------------- API ROUTES ----------------

// System Settings
app.get('/api/settings', (req: Request, res: Response) => {
  res.json({ success: true, data: db.settings });
});

app.put('/api/settings', (req: Request, res: Response) => {
  db.settings = { ...db.settings, ...req.body };
  saveDataStore(db);
  logAudit('Quản trị hệ thống', 'ADMIN', 'Cấu hình hệ thống', 'Cập nhật cấu hình chung');
  res.json({ success: true, message: 'Cập nhật cấu hình hệ thống thành công', data: db.settings });
});

// Authentication
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập tên đăng nhập và mật khẩu' });
  }

  const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  
  if (!user) {
    logAudit(username, 'UNKNOWN', 'Xác thực', `Đăng nhập thất bại cho tài khoản ${username}`, 'THẤT_BẠI', 'Tài khoản không tồn tại');
    return res.status(401).json({ success: false, message: 'Tên đăng nhập hoặc mật khẩu không chính xác' });
  }

  if (user.status === 'BỊ_KHÓA') {
    logAudit(username, user.role, 'Xác thực', `Đăng nhập tài khoản bị khóa ${username}`, 'THẤT_BẠI', 'Tài khoản đang bị khóa');
    return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ Văn phòng Quản trị' });
  }

  // Password validation: check custom password if set, else fallback
  const isValidPassword = user.password 
    ? user.password === password 
    : ((username === 'admin' && password === 'Admin@123456') || password.length >= 6);

  if (!isValidPassword) {
    logAudit(username, user.role, 'Xác thực', `Sai mật khẩu cho ${username}`, 'THẤT_BẠI');
    return res.status(401).json({ success: false, message: 'Mật khẩu không chính xác' });
  }

  user.lastLogin = new Date().toISOString().replace('T', ' ').substring(0, 16);
  saveDataStore(db);

  logAudit(user.fullName, user.role, 'Xác thực', `Đăng nhập hệ thống thành công`);

  const mockToken = `JWT_TOKEN_${user.id}_${Date.now()}`;
  res.json({
    success: true,
    message: 'Đăng nhập thành công',
    data: {
      user,
      token: mockToken,
      refreshToken: `REFRESH_TOKEN_${user.id}`,
    }
  });
});

app.post('/api/auth/change-password', (req: Request, res: Response) => {
  const { userId, oldPassword, newPassword } = req.body;
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });
  }

  if (user.password && user.password !== oldPassword) {
    return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác' });
  }

  user.password = newPassword;
  user.mustChangePassword = false;
  saveDataStore(db);
  logAudit(user.fullName, user.role, 'Tài khoản', `Đổi mật khẩu thành công cho tài khoản ${user.username}`);
  res.json({ success: true, message: 'Đổi mật khẩu thành công' });
});

// Employees CRUD
app.get('/api/employees', (req: Request, res: Response) => {
  const { search, departmentId, employmentType, workStatus, gender, page = '1', pageSize = '10000' } = req.query;

  let filtered = [...db.employees];

  if (search && typeof search === 'string' && search.trim() !== '') {
    const term = search.toLowerCase().trim();
    filtered = filtered.filter(e => 
      e.fullName.toLowerCase().includes(term) ||
      e.code.toLowerCase().includes(term) ||
      e.idCardNo.includes(term) ||
      e.contact.phone.includes(term) ||
      e.contact.workEmail.toLowerCase().includes(term)
    );
  }

  if (departmentId && departmentId !== 'ALL') {
    filtered = filtered.filter(e => e.work.departmentId === departmentId);
  }

  if (employmentType && employmentType !== 'ALL') {
    filtered = filtered.filter(e => e.work.employmentType === employmentType);
  }

  if (workStatus && workStatus !== 'ALL') {
    filtered = filtered.filter(e => e.work.workStatus === workStatus);
  }

  if (gender && gender !== 'ALL') {
    filtered = filtered.filter(e => e.gender === gender);
  }

  const p = parseInt(page as string) || 1;
  const ps = parseInt(pageSize as string) || 100;
  const total = filtered.length;
  const startIndex = (p - 1) * ps;
  const paginated = filtered.slice(startIndex, startIndex + ps);

  res.json({
    success: true,
    data: paginated,
    meta: {
      page: p,
      pageSize: ps,
      total,
      totalPages: Math.ceil(total / ps)
    }
  });
});

app.get('/api/employees/:id', (req: Request, res: Response) => {
  const emp = db.employees.find(e => e.id === req.params.id);
  if (!emp) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ cán bộ' });
  }
  res.json({ success: true, data: emp });
});

app.post('/api/employees', (req: Request, res: Response) => {
  const empData: Employee = req.body;
  
  // Validate duplicate code, CCCD, phone or email
  const existingCode = db.employees.find(e => e.code === empData.code);
  if (existingCode) {
    return res.status(400).json({ success: false, message: `Mã cán bộ ${empData.code} đã tồn tại trong hệ thống` });
  }

  const existingCCCD = db.employees.find(e => e.idCardNo === empData.idCardNo);
  if (existingCCCD) {
    return res.status(400).json({ success: false, message: `Số CCCD ${empData.idCardNo} trùng với hồ sơ của ${existingCCCD.fullName}` });
  }

  const newEmp: Employee = {
    ...empData,
    id: `EMP-${Date.now()}`,
    createdAt: new Date().toISOString().substring(0, 10),
    updatedAt: new Date().toISOString().substring(0, 10),
  };

  db.employees.unshift(newEmp);
  saveDataStore(db);
  logAudit('Cán bộ tổ chức', 'OFFICE', 'Quản lý nhân sự', `Thêm mới hồ sơ cán bộ ${newEmp.fullName} (${newEmp.code})`);

  res.json({ success: true, message: 'Thêm mới hồ sơ cán bộ thành công', data: newEmp });
});

app.put('/api/employees/:id', (req: Request, res: Response) => {
  const index = db.employees.findIndex(e => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ cán bộ' });
  }

  const updated: Employee = {
    ...db.employees[index],
    ...req.body,
    updatedAt: new Date().toISOString().substring(0, 10),
  };

  db.employees[index] = updated;
  saveDataStore(db);
  logAudit('Cán bộ tổ chức', 'OFFICE', 'Quản lý nhân sự', `Cập nhật hồ sơ cán bộ ${updated.fullName} (${updated.code})`);

  res.json({ success: true, message: 'Cập nhật thông tin cán bộ thành công', data: updated });
});

app.delete('/api/employees/:id', (req: Request, res: Response) => {
  const index = db.employees.findIndex(e => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ cán bộ' });
  }
  const removed = db.employees[index];
  db.employees.splice(index, 1);
  saveDataStore(db);
  logAudit('Văn phòng', 'OFFICE', 'Quản lý nhân sự', `Xóa hồ sơ cán bộ ${removed.fullName} (${removed.code})`);

  res.json({ success: true, message: 'Xóa hồ sơ cán bộ thành công' });
});

// Departments CRUD
app.get('/api/departments', (req: Request, res: Response) => {
  res.json({ success: true, data: db.departments });
});

app.post('/api/departments', (req: Request, res: Response) => {
  const newDept: Department = {
    ...req.body,
    id: `DEPT-${Date.now()}`,
    currentCount: 0,
    status: 'HOẠT_ĐỘNG',
  };
  db.departments.push(newDept);
  saveDataStore(db);
  logAudit('Quản trị', 'ADMIN', 'Cơ cấu tổ chức', `Thêm mới đơn vị ${newDept.name}`);
  res.json({ success: true, message: 'Thêm mới đơn vị thành công', data: newDept });
});

app.put('/api/departments/:id', (req: Request, res: Response) => {
  const index = db.departments.findIndex(d => d.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Đơn vị không tồn tại' });
  }
  db.departments[index] = { ...db.departments[index], ...req.body };
  saveDataStore(db);
  logAudit('Quản trị', 'ADMIN', 'Cơ cấu tổ chức', `Cập nhật đơn vị ${db.departments[index].name}`);
  res.json({ success: true, message: 'Cập nhật đơn vị thành công', data: db.departments[index] });
});

// Contracts CRUD
app.get('/api/contracts', (req: Request, res: Response) => {
  res.json({ success: true, data: db.contracts });
});

app.post('/api/contracts', (req: Request, res: Response) => {
  const newContract: EmploymentContract = {
    ...req.body,
    id: `CT-${Date.now()}`,
    status: 'ĐANG_HIỆU_LỰC',
  };
  db.contracts.unshift(newContract);
  saveDataStore(db);
  logAudit('Cán bộ tổ chức', 'OFFICE', 'Quản lý hợp đồng', `Tạo hợp đồng số ${newContract.contractNo} cho ${newContract.employeeName}`);
  res.json({ success: true, message: 'Tạo hợp đồng thành công', data: newContract });
});

app.put('/api/contracts/:id', (req: Request, res: Response) => {
  const index = db.contracts.findIndex(c => c.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Hợp đồng không tồn tại' });
  }
  db.contracts[index] = { ...db.contracts[index], ...req.body };
  saveDataStore(db);
  logAudit('Cán bộ tổ chức', 'OFFICE', 'Quản lý hợp đồng', `Cập nhật hợp đồng số ${db.contracts[index].contractNo}`);
  res.json({ success: true, message: 'Cập nhật hợp đồng thành công', data: db.contracts[index] });
});

app.delete('/api/contracts/:id', (req: Request, res: Response) => {
  const ct = db.contracts.find(c => c.id === req.params.id);
  db.contracts = db.contracts.filter(c => c.id !== req.params.id);
  saveDataStore(db);
  if (ct) {
    logAudit('Cán bộ tổ chức', 'OFFICE', 'Quản lý hợp đồng', `Xóa hợp đồng số ${ct.contractNo} của ${ct.employeeName}`);
  }
  res.json({ success: true, message: 'Xóa hợp đồng thành công' });
});

// Leaves CRUD & Workflow
app.get('/api/leaves', (req: Request, res: Response) => {
  res.json({ success: true, data: db.leaves });
});

app.post('/api/leaves', (req: Request, res: Response) => {
  const newLeave: LeaveRequest = {
    ...req.body,
    id: `LV-${Date.now()}`,
    status: 'CHỜ_PHÊ_DUYỆT',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
  };
  db.leaves.unshift(newLeave);

  // Add notification for approval
  db.notifications.unshift({
    id: `NOTIF-${Date.now()}`,
    title: 'Đơn xin nghỉ phép mới',
    message: `${newLeave.employeeName} đã gửi đơn xin nghỉ phép từ ${newLeave.fromDate} đến ${newLeave.toDate}`,
    category: 'NGHỈ_PHÉP',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    isRead: false,
  });

  saveDataStore(db);
  logAudit(newLeave.employeeName, 'EMPLOYEE', 'Quản lý nghỉ phép', `Gửi đơn nghỉ phép (${newLeave.daysCount} ngày)`);
  res.json({ success: true, message: 'Gửi đơn nghỉ phép thành công', data: newLeave });
});

app.post('/api/leaves/:id/approve', (req: Request, res: Response) => {
  const { status, opinion, approvedBy } = req.body;
  const leave = db.leaves.find(l => l.id === req.params.id);
  if (!leave) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đơn nghỉ phép' });
  }

  leave.status = status; // 'ĐÃ_PHÊ_DUYỆT' or 'TỪ_CHỐI'
  leave.reviewerOpinion = opinion;
  leave.approvedBy = approvedBy || 'Lãnh đạo đơn vị';

  saveDataStore(db);
  logAudit(leave.approvedBy, 'LEADER', 'Quản lý nghỉ phép', `${status === 'ĐÃ_PHÊ_DUYỆT' ? 'Phê duyệt' : 'Từ chối'} đơn nghỉ phép của ${leave.employeeName}`);

  res.json({ success: true, message: 'Xử lý đơn nghỉ phép thành công', data: leave });
});

// Tasks CRUD
app.get('/api/tasks', (req: Request, res: Response) => {
  res.json({ success: true, data: db.tasks });
});

app.post('/api/tasks', (req: Request, res: Response) => {
  const newTask: Task = {
    ...req.body,
    id: `TSK-${Date.now()}`,
    progressPercent: req.body.progressPercent || 0,
    status: req.body.status || 'CHƯA_THỰC_HIỆN',
  };
  db.tasks.unshift(newTask);
  saveDataStore(db);
  logAudit('Lãnh đạo', 'LEADER', 'Quản lý nhiệm vụ', `Giao nhiệm vụ: ${newTask.title}`);
  res.json({ success: true, message: 'Tạo nhiệm vụ thành công', data: newTask });
});

app.put('/api/tasks/:id', (req: Request, res: Response) => {
  const index = db.tasks.findIndex(t => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Nhiệm vụ không tồn tại' });
  }
  db.tasks[index] = { ...db.tasks[index], ...req.body };
  saveDataStore(db);
  res.json({ success: true, message: 'Cập nhật tiến độ nhiệm vụ thành công', data: db.tasks[index] });
});

// Evaluations
app.get('/api/evaluations', (req: Request, res: Response) => {
  res.json({ success: true, data: db.evaluations });
});

app.post('/api/evaluations', (req: Request, res: Response) => {
  const newEv: EmployeeEvaluation = {
    ...req.body,
    id: `EV-${Date.now()}`,
    approvedDate: new Date().toISOString().substring(0, 10),
  };
  db.evaluations.unshift(newEv);
  saveDataStore(db);
  res.json({ success: true, message: 'Lưu kết quả đánh giá thành công', data: newEv });
});

app.put('/api/evaluations/:id', (req: Request, res: Response) => {
  const index = db.evaluations.findIndex(e => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy phiếu đánh giá' });
  }
  db.evaluations[index] = { ...db.evaluations[index], ...req.body };
  saveDataStore(db);
  res.json({ success: true, message: 'Cập nhật phiếu đánh giá thành công', data: db.evaluations[index] });
});

app.delete('/api/evaluations/:id', (req: Request, res: Response) => {
  db.evaluations = db.evaluations.filter(e => e.id !== req.params.id);
  saveDataStore(db);
  res.json({ success: true, message: 'Xóa phiếu đánh giá thành công' });
});

// Profile Update Requests
app.get('/api/profile-requests', (req: Request, res: Response) => {
  res.json({ success: true, data: db.profileRequests });
});

app.post('/api/profile-requests', (req: Request, res: Response) => {
  const newReq: ProfileUpdateRequest = {
    ...req.body,
    id: `REQ-${Date.now()}`,
    requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    status: 'ĐÃ_GỬI',
  };
  db.profileRequests.unshift(newReq);
  saveDataStore(db);
  logAudit(newReq.employeeName, 'EMPLOYEE', 'Cập nhật hồ sơ', 'Gửi đề nghị cập nhật thông tin cá nhân');
  res.json({ success: true, message: 'Đã gửi đề nghị cập nhật thông tin', data: newReq });
});

app.post('/api/profile-requests/:id/review', (req: Request, res: Response) => {
  const { status, rejectionReason, approvedBy } = req.body;
  const pReq = db.profileRequests.find(r => r.id === req.params.id);
  if (!pReq) {
    return res.status(404).json({ success: false, message: 'Đề nghị không tồn tại' });
  }

  pReq.status = status;
  pReq.rejectionReason = rejectionReason;
  pReq.approvedBy = approvedBy || 'Văn phòng';
  pReq.approvedAt = new Date().toISOString().substring(0, 10);

  if (status === 'ĐÃ_PHÊ_DUYỆT') {
    // Apply changes to actual employee profile
    const empIndex = db.employees.findIndex(e => e.id === pReq.employeeId);
    if (empIndex !== -1) {
      try {
        const newObj = JSON.parse(pReq.newDataJson);
        db.employees[empIndex] = { ...db.employees[empIndex], ...newObj };
      } catch (e) {
        console.error('Error parsing new profile data json', e);
      }
    }
  }

  saveDataStore(db);
  logAudit(approvedBy || 'Văn phòng', 'OFFICE', 'Phê duyệt hồ sơ', `${status === 'ĐÃ_PHÊ_DUYỆT' ? 'Phê duyệt' : 'Từ chối'} đề nghị cập nhật của ${pReq.employeeName}`);
  res.json({ success: true, message: 'Đã xử lý đề nghị thành công', data: pReq });
});

// Categories
app.get('/api/categories', (req: Request, res: Response) => {
  res.json({ success: true, data: db.categories });
});

app.post('/api/categories', (req: Request, res: Response) => {
  const newItem: CategoryItem = {
    ...req.body,
    id: `CAT-${Date.now()}`,
    status: 'HOẠT_ĐỘNG',
  };
  db.categories.push(newItem);
  saveDataStore(db);
  res.json({ success: true, message: 'Thêm mục danh mục thành công', data: newItem });
});

// Notifications
app.get('/api/notifications', (req: Request, res: Response) => {
  res.json({ success: true, data: db.notifications });
});

app.put('/api/notifications/:id/read', (req: Request, res: Response) => {
  const item = db.notifications.find(n => n.id === req.params.id);
  if (item) {
    item.isRead = true;
    saveDataStore(db);
  }
  res.json({ success: true });
});

// Users CRUD
app.get('/api/users', (req: Request, res: Response) => {
  res.json({ success: true, data: db.users });
});

app.post('/api/users', (req: Request, res: Response) => {
  const { username, fullName, email, role, departmentId, departmentName, employeeId, password, status } = req.body;

  if (!username || !fullName) {
    return res.status(400).json({ success: false, message: 'Tên đăng nhập và Họ tên người dùng là bắt buộc' });
  }

  const existing = db.users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
  if (existing) {
    return res.status(400).json({ success: false, message: `Tên đăng nhập "${username}" đã tồn tại trong hệ thống` });
  }

  const newUser: User = {
    id: `USR-${Date.now()}`,
    username: username.trim(),
    fullName: fullName.trim(),
    email: email || `${username.trim()}@mttq.dienbien.gov.vn`,
    role: role || 'EMPLOYEE',
    departmentId: departmentId || undefined,
    departmentName: departmentName || undefined,
    employeeId: employeeId || undefined,
    password: password || 'Mttq@2026',
    status: status || 'HOẠT_ĐỘNG',
    mustChangePassword: true,
    createdAt: new Date().toISOString().substring(0, 10),
  };

  db.users.unshift(newUser);
  saveDataStore(db);
  logAudit('Quản trị viên', 'ADMIN', 'Quản lý tài khoản', `Tạo tài khoản người dùng mới: ${newUser.username} (${newUser.fullName})`);

  res.json({ success: true, message: 'Tạo tài khoản người dùng thành công', data: newUser });
});

app.put('/api/users/:id', (req: Request, res: Response) => {
  const index = db.users.findIndex(u => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản người dùng' });
  }

  const currentUser = db.users[index];
  const updatedUser: User = {
    ...currentUser,
    ...req.body,
    id: currentUser.id,
    username: currentUser.username, // keep username unchanged
  };

  db.users[index] = updatedUser;
  saveDataStore(db);
  logAudit('Quản trị viên', 'ADMIN', 'Quản lý tài khoản', `Cập nhật thông tin tài khoản ${updatedUser.username}`);

  res.json({ success: true, message: 'Cập nhật tài khoản thành công', data: updatedUser });
});

app.delete('/api/users/:id', (req: Request, res: Response) => {
  const index = db.users.findIndex(u => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản người dùng' });
  }

  const userToDelete = db.users[index];
  if (userToDelete.username === 'admin') {
    return res.status(400).json({ success: false, message: 'Không thể xóa tài khoản Quản trị viên gốc (admin)' });
  }

  db.users.splice(index, 1);
  saveDataStore(db);
  logAudit('Quản trị viên', 'ADMIN', 'Quản lý tài khoản', `Xóa tài khoản người dùng ${userToDelete.username} (${userToDelete.fullName})`);

  res.json({ success: true, message: 'Xóa tài khoản người dùng thành công' });
});

app.post('/api/users/:id/reset-password', (req: Request, res: Response) => {
  const { newPassword } = req.body;
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản người dùng' });
  }

  const pwd = newPassword || 'Mttq@2026';
  user.password = pwd;
  user.mustChangePassword = true;
  saveDataStore(db);
  logAudit('Quản trị viên', 'ADMIN', 'Quản lý tài khoản', `Đặt lại mật khẩu cho tài khoản ${user.username}`);

  res.json({ success: true, message: `Đặt lại mật khẩu cho tài khoản ${user.username} thành công` });
});

// Audit Logs
app.get('/api/audit-logs', (req: Request, res: Response) => {
  res.json({ success: true, data: db.auditLogs });
});

// Data seed reset API
app.post('/api/data/reset-seed', (req: Request, res: Response) => {
  db = {
    settings: INITIAL_SETTINGS,
    departments: INITIAL_DEPARTMENTS,
    users: INITIAL_USERS,
    employees: INITIAL_EMPLOYEES,
    contracts: INITIAL_CONTRACTS,
    leaves: INITIAL_LEAVES,
    tasks: INITIAL_TASKS,
    evaluations: INITIAL_EVALUATIONS,
    planning: INITIAL_PLANNING,
    notifications: INITIAL_NOTIFICATIONS,
    categories: INITIAL_CATEGORIES,
    auditLogs: INITIAL_AUDIT_LOGS,
    profileRequests: [],
  };
  saveDataStore(db);
  res.json({ success: true, message: 'Khôi phục dữ liệu gốc mẫu thành công' });
});

// Start Server with Vite Middleware in Development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`PHẦN MỀM QUẢN LÝ NHÂN SỰ - UY BAN MTTQ VN TỈNH ĐIỆN BIÊN`);
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    console.log(`=======================================================`);
  });
}

startServer();
