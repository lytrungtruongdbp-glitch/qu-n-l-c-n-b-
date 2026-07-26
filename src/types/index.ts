export type Gender = 'Nam' | 'Nữ' | 'Khác';

export type EmploymentType = 'Biên chế' | 'Hợp đồng Nghị định 111' | 'Tập sự' | 'Biệt phái' | 'Thử việc' | 'Người lao động' | 'Viên chức';

export type WorkStatus = 'Đang công tác' | 'Nghỉ hưu' | 'Chuyển công tác' | 'Nghỉ phép' | 'Đang đi học' | 'Nghỉ thai sản' | 'Nghỉ không lương' | 'Đã thôi việc';

export type RoleType = 
  | 'ADMIN' 
  | 'LEADER' 
  | 'OFFICE' 
  | 'DEPT_HEAD' 
  | 'DEPARTMENT_LEADER'
  | 'EMPLOYEE';

export interface Permission {
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
  export: boolean;
  viewSensitive: boolean;
  manageCategories: boolean;
}

export interface RolePermissions {
  employees: Permission;
  departments: Permission;
  contracts: Permission;
  leaves: Permission;
  attendance: Permission;
  tasks: Permission;
  evaluations: Permission;
  appointments: Permission;
  reports: Permission;
  categories: Permission;
  users: Permission;
  auditLogs: Permission;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  avatar?: string;
  role: RoleType;
  departmentId?: string;
  departmentName?: string;
  employeeId?: string;
  status: 'HOẠT_ĐỘNG' | 'BỊ_KHÓA';
  mustChangePassword?: boolean;
  lastLogin?: string;
  createdAt: string;
  password?: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  shortName: string;
  parentId?: string;
  type: 'BAN_THUONG_TRUC' | 'VAN_PHONG' | 'BAN_CHUYEN_MON' | 'TO_CHUC_CTXH' | 'DON_VI_TRUC_THUOC' | 'CAP_XA_PHUONG';
  address?: string;
  phone?: string;
  email?: string;
  headName?: string;
  headPosition?: string;
  assignedQuota: number; // Biên chế được giao
  currentCount: number; // Số lượng hiện có
  status: 'HOẠT_ĐỘNG' | 'TẠM_DỪNG';
  description?: string;
  children?: Department[];
}

export interface ContactInfo {
  phone: string;
  workEmail: string;
  personalEmail: string;
  permanentAddress: string;
  currentAddress: string;
  taxCode?: string;
  socialInsuranceNo?: string;
  healthInsuranceNo?: string;
  bankAccount?: string;
  bankName?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export interface WorkInfo {
  departmentId: string;
  departmentName: string;
  managingAgency?: string; // Cơ quan, đơn vị quản lý CBCC (1. Cơ quan quản lý)
  position: string; // Chức vụ (12. Chức vụ hiện tại)
  jobTitle: string; // Chức danh
  primaryDuties?: string; // Công việc chính được giao (13. Công việc chính được giao)
  civilServantRank: string; // Ngạch công chức/viên chức (14. Ngạch công chức)
  rankCode: string; // Mã ngạch
  salaryCoefficient: number; // Hệ số lương (14. Hệ số)
  salaryGrade: number; // Bậc lương (14. Bậc lương)
  positionAllowance?: number; // Phụ cấp chức vụ (14. Phụ cấp chức vụ)
  responsibilityAllowance?: number; // Phụ cấp trách nhiệm
  otherAllowance?: number; // Phụ cấp khác (14. Phụ cấp khác)
  lastSalaryRaiseDate: string; // Ngày hưởng lương hiện tại (14. Ngày hưởng)
  nextSalaryRaiseDate: string; // Ngày nâng lương tiếp theo
  employmentType: EmploymentType;
  recruitmentType: string; // Nghề nghiệp khi được tuyển dụng (10. Nghề nghiệp khi được tuyển dụng)
  recruitmentDate: string; // Ngày tuyển dụng (11. Ngày tuyển dụng)
  recruitmentAgency?: string; // Cơ quan tuyển dụng (11. Cơ quan tuyển dụng)
  joinAgencyDate: string; // Ngày vào cơ quan
  officialDate?: string; // Ngày vào biên chế
  workStatus: WorkStatus;
  directManagerId?: string;
  directManagerName?: string;
}

export interface PartyInfo {
  partyJoinDate?: string; // Ngày kết nạp vào Đảng CSVN (19. Ngày kết nạp)
  partyOfficialDate?: string; // Ngày chính thức (19. Ngày chính thức)
  partyCardNo?: string; // Số thẻ Đảng viên (20. Số thẻ Đảng)
  partyCell?: string; // Chi bộ sinh hoạt (20. Chi bộ sinh hoạt)
  partyPosition?: string; // Chức vụ Đảng hiện nay (19. Chức vụ Đảng)
  unionMember: boolean;
  unionPosition?: string;
  youthUnionMember?: boolean;
  otherOrganizations?: string;
  militaryJoinDate?: string; // Ngày nhập ngũ (21. Ngày nhập ngũ)
  militaryDischargeDate?: string; // Ngày xuất ngũ (21. Ngày xuất ngũ)
  highestMilitaryRank?: string; // Quân hàm cao nhất (21. Quân hàm cao nhất)
  highestTitle?: string; // Danh hiệu được phong tặng cao nhất (22. Danh hiệu được phong tặng cao nhất)
  workStrengths?: string; // Sở trường công tác (23. Sở trường công tác)
}

export interface EducationInfo {
  generalEducation: string; // Trình độ phổ thông (12/12)
  highestQualification: string; // Đại học, Thạc sĩ, Tiến sĩ...
  major: string; // Chuyên ngành
  institution: string; // Cơ sở đào tạo
  graduationYear: number;
  learningMode?: string; // Chính quy, Tại chức, Từ xa
  degreeClassification: string; // Xuất sắc, Giỏi, Khá, TB
  politicalTheory: string; // Sơ cấp, Trung cấp, Cao cấp
  stateManagement: string; // Chuyên viên, CV chính, CV cao cấp...
  computingSkill: string; // Cơ bản, Nâng cao, CNTT...
  foreignLanguage: string; // Tiếng Anh B1, TOEIC, IELT...
  ethnicLanguageCert?: string; // Tiếng H'Mông, Tiếng Thái...
  otherCertificates?: string[];
}

export interface WorkHistoryItem {
  id: string;
  fromMonthYear: string;
  toMonthYear: string;
  organization: string;
  position: string;
  jobTitle: string;
  location: string;
  decisionNo?: string;
  decisionDate?: string;
  documentUrl?: string;
  notes?: string;
}

export interface SalaryHistoryItem {
  id: string;
  effectiveDate: string;
  rankName: string;
  grade: number;
  coefficient: number;
  allowance: number;
  decisionNo: string;
  decisionDate: string;
  reason: string;
  nextRaiseDate: string;
  documentUrl?: string;
}

export interface AppointmentItem {
  id: string;
  decisionType: 'Bổ nhiệm' | 'Bổ nhiệm lại' | 'Điều động' | 'Luân chuyển' | 'Giao quyền';
  oldPosition: string;
  newPosition: string;
  oldDepartment: string;
  newDepartment: string;
  effectiveDate: string;
  termMonths: number;
  nextAppointmentDate: string;
  decisionNo: string;
  decisionDate: string;
  issuingAuthority: string;
  documentUrl?: string;
  notes?: string;
}

export interface TrainingItem {
  id: string;
  courseName: string;
  organizer: string;
  mode: string;
  startDate: string;
  endDate: string;
  result: string;
  budget: number;
  certificateName?: string;
  documentUrl?: string;
  notes?: string;
}

export interface RewardItem {
  id: string;
  year: number;
  emulationTitle: string; // Danh hiệu thi đua (Lao động tiên tiến, Chiến sĩ thi đua...)
  rewardForm: string; // Bằng khen, Giấy khen...
  level: string; // Cấp Tỉnh, Cấp Bộ, Cấp Cơ quan...
  decisionNo: string;
  decisionDate: string;
  achievementSummary: string;
  documentUrl?: string;
}

export interface DisciplineItem {
  id: string;
  form: string; // Khiển trách, Cảnh cáo, Hạ bậc lương, Buộc thôi việc
  authority: string;
  decisionNo: string;
  decisionDate: string;
  durationMonths: number;
  reason: string;
  documentUrl?: string;
}

export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: string; // Bố, Mẹ, Vợ/Chồng, Con...
  birthYear: number;
  occupation: string;
  workplace: string;
  address: string;
  side?: 'Bản thân' | 'Vợ/Chồng';
  notes?: string;
}

export interface HealthAndPolicy {
  healthStatus: string;
  bloodType: string;
  heightCm?: number;
  weightKg?: number;
  policyCategory?: string; // Thương binh, Gia đình liệt sĩ...
  socialInsuranceNo?: string; // Số sổ Bảo hiểm xã hội
  notes?: string;
}

export interface DocumentItem {
  id: string;
  fileName: string;
  docType: 'Sơ yếu lý lịch' | 'CCCD' | 'Văn bằng' | 'Chứng chỉ' | 'Quyết định tuyển dụng' | 'Quyết định bổ nhiệm' | 'Quyết định nâng lương' | 'Hợp đồng' | 'Khác';
  uploadDate: string;
  uploadedBy: string;
  sizeBytes: number;
  version: string;
  accessRole: 'TẤT_CẢ' | 'LÃNH_ĐẠO' | 'CÁN_BỘ_TỔ_CHỨC';
  fileUrl: string;
}

export interface Employee {
  id: string;
  code: string; // Mã cán bộ (CB001...)
  fullName: string;
  aliasName?: string;
  dob: string; // YYYY-MM-DD
  gender: Gender;
  placeOfBirth: string;
  nativePlace: string; // Quê quán
  ethnicity: string; // Dân tộc (Kinh, Thái, H'Mông...)
  religion: string; // Tôn giáo
  nationality: string;
  idCardNo: string; // Số CCCD
  idCardIssueDate: string;
  idCardIssuePlace: string;
  maritalStatus: string;
  avatarUrl: string;
  
  contact: ContactInfo;
  work: WorkInfo;
  party: PartyInfo;
  education: EducationInfo;
  workHistory: WorkHistoryItem[];
  salaryHistory: SalaryHistoryItem[];
  appointments: AppointmentItem[];
  trainings: TrainingItem[];
  rewards: RewardItem[];
  disciplines: DisciplineItem[];
  family: FamilyMember[];
  health: HealthAndPolicy;
  documents: DocumentItem[];

  agencyEvaluation?: string; // Nhận xét, đánh giá của cơ quan, đơn vị quản lý CBCC (Mẫu 2C mục 30)

  isLocked?: boolean;
  isDraft?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmploymentContract {
  id: string;
  contractNo: string;
  employeeId: string;
  employeeCode?: string;
  employeeName: string;
  contractType: string;
  signDate?: string;
  effectiveDate?: string;
  expirationDate?: string;
  startDate?: string;
  endDate?: string;
  position?: string;
  salary?: number;
  salaryGrade?: number;
  salaryCoefficient?: number;
  allowance?: number;
  departmentName?: string;
  signedBy?: string;
  status: 'ĐANG_HIỆU_LỰC' | 'SẮP_HẾT_HẠN' | 'ĐÃ_HẾT_HẠN' | 'ĐÃ_THANH_LÝ' | 'THANH_LÝ';
  documentUrl?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  leaveType: 'PhepNam' | 'OmDau' | 'ThaiSan' | 'ViecRieng' | 'KhongLuong' | 'Khac';
  fromDate: string;
  toDate: string;
  daysCount: number;
  reason: string;
  handoverToPerson?: string;
  handoverContent?: string;
  attachmentUrl?: string;
  status: 'NHÁP' | 'CHỜ_XÁC_NHẬN' | 'CHỜ_PHÊ_DUYỆT' | 'ĐÃ_PHÊ_DUYỆT' | 'TỪ_CHỐI' | 'ĐÃ_HỦY';
  reviewerOpinion?: string;
  approvedBy?: string;
  createdAt: string;
}

export interface LeaveBalance {
  employeeId: string;
  year: number;
  totalAnnualLeave: number;
  usedLeave: number;
  remainingLeave: number;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  date: string; // YYYY-MM-DD
  status: 'Đi làm' | 'Nghỉ phép' | 'Nghỉ lễ' | 'Đi công tác' | 'Nghỉ không lương' | 'Làm online' | 'Nghỉ chế độ';
  checkIn?: string;
  checkOut?: string;
  lateMinutes?: number;
  earlyMinutes?: number;
  notes?: string;
}

export interface Task {
  id: string;
  title: string;
  content: string;
  assignedBy: string;
  leadEmployeeId: string;
  leadEmployeeName: string;
  supportEmployeeNames?: string;
  departmentName: string;
  startDate: string;
  dueDate: string;
  priority: 'CAO' | 'TRUNG_BÌNH' | 'THẤP';
  progressPercent: number;
  status: 'CHƯA_THỰC_HIỆN' | 'ĐANG_THỰC_HIỆN' | 'CHỜ_XÁC_NHẬN' | 'HOÀN_THÀNH' | 'QUÁ_HẠN' | 'TẠM_DỪNG';
  resultNotes?: string;
  rating?: string;
  attachmentUrl?: string;
}

export interface EmployeeEvaluation {
  id: string;
  year: number;
  period: 'Quý I' | 'Quý II' | 'Quý III' | 'Quý IV' | 'Cả năm' | string;
  employeeId: string;
  employeeCode?: string;
  employeeName: string;
  departmentName: string;
  position?: string;
  selfRating: string;
  deptHeadOpinion?: string;
  leaderOpinion?: string;
  score?: number;
  finalClassification: 'Hoàn thành xuất sắc nhiệm vụ' | 'Hoàn thành tốt nhiệm vụ' | 'Hoàn thành nhiệm vụ' | 'Không hoàn thành nhiệm vụ';
  finalRating?: string;
  documentUrl?: string;
  approvedDate: string;
  notes?: string;
  evaluatedBy?: string;
}

export interface EmployeePlanning {
  id: string;
  employeeId: string;
  employeeName: string;
  plannedPosition: string; // Chức danh quy hoạch
  period: string; // Giai đoạn 2026-2031
  status: 'ĐANG_QUY_HOẠCH' | 'ĐÃ_BỔ_NHIỆM' | 'ĐƯA_RA_KHỎI_QUY_HOẠCH';
  notes?: string;
}

export interface RetirementInfo {
  employeeId: string;
  employeeName: string;
  gender: Gender;
  dob: string;
  expectedRetirementDate: string;
  monthsRemaining: number;
  alertMilestone: '60 THÁNG' | '36 THÁNG' | '24 THÁNG' | '12 THÁNG' | '6 THÁNG' | '3 THÁNG' | 'BÌNH_THƯỜNG';
  status: 'DANG_CONG_TAC' | 'SAP_NGHI_HUU' | 'DA_RA_QUYET_DINH' | 'DA_NGHI_HUU';
}

export interface ProfileUpdateRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  requestedAt: string;
  oldDataJson: string;
  newDataJson: string;
  fieldSummaries: string;
  status: 'NHÁP' | 'ĐÃ_GỬI' | 'ĐANG_KIỂM_TRA' | 'YÊU_CẦU_BỔ_SUNG' | 'ĐÃ_PHÊ_DUYỆT' | 'TỪ_CHỐI';
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'HỢP_ĐỒNG' | 'NÂNG_LƯƠNG' | 'BỔ_NHIỆM' | 'NGHỈ_HƯU' | 'NGHỈ_PHÉP' | 'NHIỆM_VỤ' | 'SINH_NHẬT' | 'HỆ_THỐNG';
  createdAt: string;
  isRead: boolean;
  linkUrl?: string;
}

export interface CategoryItem {
  id: string;
  categoryCode: string;
  code: string;
  name: string;
  order: number;
  status: 'HOẠT_ĐỘNG' | 'BỊ_KHÓA';
  description?: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  role: string;
  ipAddress: string;
  device: string;
  feature: string;
  action: string;
  oldValue?: string;
  newValue?: string;
  result: 'THÀNH_CÔNG' | 'THẤT_BẠI';
  reason?: string;
  timestamp: string;
}

export interface SystemSettings {
  agencyName: string;
  subTitle: string;
  logoUrl?: string; // URL hoặc Data Base64 hình ảnh logo biểu trưng cơ quan
  retirementAgeMale?: number;
  retirementAgeFemale?: number;
  themeMode: 'light' | 'dark';
  fontSizeScale: number; // 100%, 110%, 120%
  captchaEnabled: boolean;
  loginMaxAttempts: number;
  sessionTimeoutMinutes: number;
  autoBackupIntervalDays: number;
}
