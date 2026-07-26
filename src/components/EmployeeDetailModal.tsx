import React, { useState } from 'react';
import {
  X,
  User,
  Briefcase,
  Flag,
  GraduationCap,
  History,
  TrendingUp,
  UserCheck,
  Award,
  AlertTriangle,
  Users as FamilyIcon,
  HeartPulse,
  FileText,
  Download,
  Eye,
  Calendar,
  Phone,
  Mail,
  MapPin,
  ShieldAlert,
  Printer
} from 'lucide-react';
import { Employee, RoleType } from '../types';
import { formatDate, formatCurrencyVND, calculateAge, calculateRetirementInfo } from '../utils/helpers';

interface EmployeeDetailModalProps {
  employee: Employee;
  onClose: () => void;
  onEdit: (employee: Employee) => void;
  currentUserRole: RoleType;
  onPrintCV: (employee: Employee) => void;
}

export const EmployeeDetailModal: React.FC<EmployeeDetailModalProps> = ({
  employee,
  onClose,
  onEdit,
  currentUserRole,
  onPrintCV
}) => {
  const [activeTab, setActiveTab] = useState<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L' | 'M'>('A');

  const tabs = [
    { id: 'A', label: 'A. Thông tin cơ bản', icon: User },
    { id: 'B', label: 'B. Thông tin công tác', icon: Briefcase },
    { id: 'C', label: 'C. Đảng & Đoàn thể', icon: Flag },
    { id: 'D', label: 'D. Trình độ đào tạo', icon: GraduationCap },
    { id: 'E', label: 'E. Quá trình công tác', icon: History },
    { id: 'F', label: 'F. Quá trình lương', icon: TrendingUp },
    { id: 'G', label: 'G. Bổ nhiệm, điều động', icon: UserCheck },
    { id: 'H', label: 'H. Đào tạo, bồi dưỡng', icon: GraduationCap },
    { id: 'I', label: 'I. Thi đua, khen thưởng', icon: Award },
    { id: 'J', label: 'J. Kỷ luật (Bảo mật)', icon: ShieldAlert, sensitive: true },
    { id: 'K', label: 'K. Quan hệ gia đình', icon: FamilyIcon, sensitive: true },
    { id: 'L', label: 'L. Sức khỏe & Chế độ', icon: HeartPulse, sensitive: true },
    { id: 'M', label: 'M. Tài liệu đính kèm', icon: FileText },
  ];

  const canViewSensitive = currentUserRole === 'ADMIN' || currentUserRole === 'OFFICE' || currentUserRole === 'LEADER';

  const retirement = calculateRetirementInfo(employee.dob, employee.gender);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 bg-gradient-to-r from-blue-900 via-sky-800 to-teal-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={employee.avatarUrl}
              alt={employee.fullName}
              className="w-12 h-12 rounded-full object-cover border-2 border-amber-300 shadow"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg text-white">{employee.fullName}</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-400 text-slate-900 rounded">
                  {employee.code}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-sky-950/80 text-cyan-200 rounded border border-cyan-400/30">
                  {employee.work.employmentType}
                </span>
              </div>
              <p className="text-xs text-sky-100 mt-0.5">
                {employee.work.position} • {employee.work.departmentName}
              </p>
            </div>
            <span className="ml-2 px-2.5 py-1 text-[10px] font-bold bg-amber-400/90 text-slate-900 rounded-full shadow border border-amber-300">
              Mẫu 2C-BNV
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPrintCV(employee)}
              className="px-3 py-1.5 text-xs bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold rounded-lg transition flex items-center gap-1.5 shadow"
              title="In Sơ yếu lý lịch 2C/TƯ"
            >
              <Printer className="w-3.5 h-3.5" />
              In lý lịch 2C
            </button>

            {(currentUserRole === 'ADMIN' || currentUserRole === 'OFFICE') && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(employee);
                }}
                className="px-3 py-1.5 text-xs bg-sky-600 hover:bg-sky-500 text-white font-medium rounded-lg transition"
              >
                Cập nhật
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Tabs Nav */}
        <div className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 px-3 flex items-center gap-1 overflow-x-auto custom-scrollbar shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            if (tab.sensitive && !canViewSensitive) return null;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2.5 px-3 text-xs font-semibold whitespace-nowrap border-b-2 flex items-center gap-1.5 transition ${
                  isSelected
                    ? 'border-sky-600 text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 rounded-t-lg'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-sky-600' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-6 text-xs text-slate-700 dark:text-slate-200">
          
          {/* TAB A: BASIC INFO */}
          {activeTab === 'A' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-400 block text-[11px]">Họ và tên khai sinh:</span>
                  <strong className="text-sm text-slate-900 dark:text-white">{employee.fullName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Tên gọi khác / Tên cũ:</span>
                  <strong>{employee.aliasName || 'Không có'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Mã cán bộ:</span>
                  <strong className="text-sky-600">{employee.code}</strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày sinh:</span>
                  <strong>{formatDate(employee.dob)} ({calculateAge(employee.dob)} tuổi)</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Giới tính:</span>
                  <strong>{employee.gender}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Dân tộc / Tôn giáo:</span>
                  <strong>{employee.ethnicity} / {employee.religion}</strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Nơi sinh:</span>
                  <span>{employee.placeOfBirth}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Quê quán (Nguyên quán):</span>
                  <span>{employee.nativePlace}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Quốc tịch / Hôn nhân:</span>
                  <span>{employee.nationality} / {employee.maritalStatus}</span>
                </div>
              </div>

              {/* CCCD & Identification */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="font-bold text-sky-800 dark:text-sky-300 text-xs border-b pb-2 border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-sky-600" />
                  GIẤY TỜ ĐỊNH DANH CÁ NHÂN & LIÊN HỆ
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Số CCCD / CMND:</span>
                    <strong className="font-mono text-sm text-slate-800 dark:text-slate-200">{employee.idCardNo}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Ngày cấp CCCD:</span>
                    <span>{formatDate(employee.idCardIssueDate)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Nơi cấp:</span>
                    <span>{employee.idCardIssuePlace}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">Số điện thoại:</span>
                    <strong className="text-teal-600">{employee.contact.phone}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Email công vụ:</span>
                    <span>{employee.contact.workEmail}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Email cá nhân:</span>
                    <span>{employee.contact.personalEmail}</span>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block text-[11px]">Địa chỉ đăng ký thường trú:</span>
                    <span>{employee.contact.permanentAddress}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Nơi ở hiện nay:</span>
                    <span>{employee.contact.currentAddress}</span>
                  </div>
                </div>
              </div>

              {/* Tax & Insurance & Bank */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block text-[11px]">Mã số thuế cá nhân:</span>
                  <span className="font-mono">{employee.contact.taxCode || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Số sổ BHXH:</span>
                  <span className="font-mono">{employee.contact.socialInsuranceNo || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Số thẻ BHYT:</span>
                  <span className="font-mono">{employee.contact.healthInsuranceNo || '—'}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Số tài khoản ngân hàng:</span>
                  <span className="font-mono font-bold">{employee.contact.bankAccount || '—'}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 block text-[11px]">Tên ngân hàng chi nhánh:</span>
                  <span>{employee.contact.bankName || '—'}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB B: WORK INFO */}
          {activeTab === 'B' && (
            <div className="space-y-4">
              <div className="p-4 bg-sky-50/60 dark:bg-sky-950/30 rounded-xl border border-sky-200 dark:border-sky-900/50 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block text-[11px]">Đơn vị công tác:</span>
                  <strong className="text-sky-900 dark:text-sky-200">{employee.work.departmentName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Chức vụ hiện tại:</span>
                  <strong className="text-slate-900 dark:text-slate-100">{employee.work.position}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Chức danh công việc:</span>
                  <span>{employee.work.jobTitle}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Ngạch công chức/viên chức:</span>
                  <span>{employee.work.civilServantRank} ({employee.work.rankCode})</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Bậc lương & Hệ số:</span>
                  <strong className="text-teal-600">Bậc {employee.work.salaryGrade} (Hệ số {employee.work.salaryCoefficient})</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Phụ cấp chức vụ / Khác:</span>
                  <span>{employee.work.positionAllowance || 0} / {employee.work.responsibilityAllowance || 0}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày hưởng lương hiện tại:</span>
                  <span>{formatDate(employee.work.lastSalaryRaiseDate)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày nâng lương tiếp theo:</span>
                  <strong className="text-amber-600">{formatDate(employee.work.nextSalaryRaiseDate)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Loại hình biên chế:</span>
                  <span className="font-semibold text-sky-700">{employee.work.employmentType}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Hình thức tuyển dụng:</span>
                  <span>{employee.work.recruitmentType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày tuyển dụng:</span>
                  <span>{formatDate(employee.work.recruitmentDate)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày vào cơ quan:</span>
                  <span>{formatDate(employee.work.joinAgencyDate)}</span>
                </div>
              </div>

              {/* Agency evaluation item 30 */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="font-bold text-xs text-sky-900 dark:text-sky-300">
                  Nhận xét, đánh giá của cơ quan, đơn vị quản lý CBCC (Mục 30 - Mẫu 2C-BNV)
                </div>
                <div className="text-xs italic p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-slate-700 dark:text-slate-200 border">
                  "{employee.agencyEvaluation || 'Gương mẫu, hoàn thành tốt nhiệm vụ được giao, chấp hành nghiêm đường lối của Đảng và chính sách pháp luật của Nhà nước.'}"
                </div>
              </div>

              {/* Retirement info preview */}
              <div className="p-4 bg-purple-50 dark:bg-purple-950/30 rounded-xl border border-purple-200 dark:border-purple-900/50 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-purple-900 dark:text-purple-300">Lộ trình nghỉ hưu dự kiến</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    Mốc nghỉ hưu theo quy định ({retirement.retirementAge} tuổi) - Ngày dự kiến: <strong>{retirement.expectedRetirementDate}</strong>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2.5 py-1 text-xs font-bold bg-purple-200 text-purple-900 dark:bg-purple-900 dark:text-purple-200 rounded-lg">
                    Còn {retirement.monthsRemaining} tháng
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB C: PARTY & UNIONS */}
          {activeTab === 'C' && (
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
              <h4 className="font-bold text-red-700 dark:text-red-400 text-xs border-b pb-2 flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-red-600" />
                THÔNG TIN ĐẢNG VÀ TỔ CHỨC CHÍNH TRỊ - XÃ HỘI
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày kết nạp Đảng CSVN:</span>
                  <strong className="text-red-600">{formatDate(employee.party?.partyJoinDate)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Ngày chính thức:</span>
                  <span>{formatDate(employee.party?.partyOfficialDate)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Số thẻ đảng viên:</span>
                  <strong className="font-mono">{employee.party?.partyCardNo || '—'}</strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Chi bộ sinh hoạt:</span>
                  <span>{employee.party?.partyCell || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Chức vụ Đảng:</span>
                  <span>{employee.party?.partyPosition || 'Đảng viên'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Đoàn viên công đoàn:</span>
                  <span>{employee.party?.unionMember ? 'Có (Chấp hành)' : 'Không'}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB D: EDUCATION & CERTIFICATES */}
          {activeTab === 'D' && (
            <div className="space-y-4">
              <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="text-slate-400 block text-[11px]">Trình độ phổ thông:</span>
                  <span>{employee.education?.generalEducation}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Trình độ chuyên môn cao nhất:</span>
                  <strong className="text-sky-700">{employee.education?.highestQualification}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Chuyên ngành đào tạo:</span>
                  <span>{employee.education?.major}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Cơ sở đào tạo:</span>
                  <span>{employee.education?.institution}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Năm tốt nghiệp & Loại:</span>
                  <span>{employee.education?.graduationYear} - {employee.education?.degreeClassification}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Trình độ Lý luận chính trị:</span>
                  <strong className="text-teal-600">{employee.education?.politicalTheory}</strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Trình độ Quản lý nhà nước:</span>
                  <span>{employee.education?.stateManagement}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Trình độ Tin học:</span>
                  <span>{employee.education?.computingSkill}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Trình độ Ngoại ngữ:</span>
                  <span>{employee.education?.foreignLanguage}</span>
                </div>

                {employee.education?.ethnicLanguageCert && (
                  <div className="sm:col-span-3 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-lg border border-amber-200">
                    <span className="text-slate-500 text-[11px] block">Chứng chỉ Tiếng dân tộc thiểu số:</span>
                    <strong className="text-amber-800 dark:text-amber-300">{employee.education.ethnicLanguageCert}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB E: WORK HISTORY TIMELINE */}
          {activeTab === 'E' && (
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                QUÁ TRÌNH CÔNG TÁC VÀ DIỄN BIẾN CHỨC VỤ
              </h4>

              {employee.workHistory.length === 0 ? (
                <p className="text-slate-500 py-6 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl">Chưa có quá trình công tác ghi nhận.</p>
              ) : (
                <div className="relative border-l-2 border-sky-600 ml-4 space-y-6 py-2">
                  {employee.workHistory.map((wh) => (
                    <div key={wh.id} className="relative pl-6">
                      <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-sky-600 border-2 border-white dark:border-slate-900" />
                      <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-sky-800 dark:text-sky-300">
                            {wh.fromMonthYear} — {wh.toMonthYear}
                          </span>
                          {wh.decisionNo && (
                            <span className="text-[10px] bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded font-mono">
                              QĐ số: {wh.decisionNo}
                            </span>
                          )}
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-white text-xs">{wh.position}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300">{wh.organization} ({wh.location})</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB F: SALARY HISTORY */}
          {activeTab === 'F' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">DIỄN BIẾN LƯƠNG VÀ BẬC LƯƠNG</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <th className="p-2 border">Ngày áp dụng</th>
                      <th className="p-2 border">Ngạch công chức</th>
                      <th className="p-2 border">Bậc</th>
                      <th className="p-2 border">Hệ số</th>
                      <th className="p-2 border">Số quyết định</th>
                      <th className="p-2 border">Lý do nâng lương</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employee.salaryHistory.length === 0 ? (
                      <tr><td colSpan={6} className="p-4 text-center text-slate-400">Chưa có lịch sử diễn biến lương</td></tr>
                    ) : (
                      employee.salaryHistory.map((sh) => (
                        <tr key={sh.id} className="border-b dark:border-slate-800 hover:bg-slate-50">
                          <td className="p-2 border">{formatDate(sh.effectiveDate)}</td>
                          <td className="p-2 border font-medium">{sh.rankName}</td>
                          <td className="p-2 border font-bold text-teal-600">Bậc {sh.grade}</td>
                          <td className="p-2 border font-bold text-sky-600">{sh.coefficient}</td>
                          <td className="p-2 border font-mono">{sh.decisionNo}</td>
                          <td className="p-2 border">{sh.reason}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB G: APPOINTMENTS */}
          {activeTab === 'G' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">QUÁ TRÌNH BỔ NHIỆM, ĐIỀU ĐỘNG & LUÂN CHUYỂN</h4>
              <div className="space-y-3">
                {employee.appointments.length === 0 ? (
                  <p className="p-4 text-center text-slate-400 bg-slate-50 rounded-xl">Chưa có dữ liệu bổ nhiệm/điều động</p>
                ) : (
                  employee.appointments.map((ap) => (
                    <div key={ap.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-sky-700">{ap.decisionType}: {ap.newPosition}</div>
                        <div className="text-[11px] text-slate-500">Đơn vị: {ap.newDepartment}</div>
                        <div className="text-[10px] text-slate-400">Số QĐ: {ap.decisionNo} ({formatDate(ap.decisionDate)}) • Cơ quan ban hành: {ap.issuingAuthority}</div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold text-amber-600 block">Thời hạn: {ap.termMonths} tháng</span>
                        <span className="text-[10px] text-slate-400">Bổ nhiệm lại dự kiến: {formatDate(ap.nextAppointmentDate)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB H: TRAININGS */}
          {activeTab === 'H' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">QUÁ TRÌNH ĐÀO TẠO, BỒI DƯỠNG CÁN BỘ</h4>
              <div className="space-y-2">
                {employee.trainings.length === 0 ? (
                  <p className="p-4 text-center text-slate-400 bg-slate-50 rounded-xl">Chưa ghi nhận khóa đào tạo</p>
                ) : (
                  employee.trainings.map((tr) => (
                    <div key={tr.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 flex justify-between">
                      <div>
                        <div className="font-bold text-xs">{tr.courseName}</div>
                        <div className="text-[11px] text-slate-500">Cơ sở tổ chức: {tr.organizer}</div>
                        <div className="text-[10px] text-slate-400">Thời gian: {formatDate(tr.startDate)} — {formatDate(tr.endDate)}</div>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded">Kết quả: {tr.result}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB I: REWARDS */}
          {activeTab === 'I' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">THÀNH TÍCH THI ĐUA VÀ HÌNH THỨC KHEN THƯỞNG</h4>
              <div className="space-y-2">
                {employee.rewards.length === 0 ? (
                  <p className="p-4 text-center text-slate-400 bg-slate-50 rounded-xl">Chưa có khen thưởng</p>
                ) : (
                  employee.rewards.map((rw) => (
                    <div key={rw.id} className="p-3 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 rounded-xl flex justify-between">
                      <div>
                        <div className="font-bold text-amber-900 dark:text-amber-300">Năm {rw.year}: {rw.emulationTitle}</div>
                        <div className="text-[11px] text-slate-600">{rw.rewardForm} ({rw.level})</div>
                        <div className="text-[10px] text-slate-400">Số QĐ: {rw.decisionNo} ({formatDate(rw.decisionDate)})</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB J: DISCIPLINES (PROTECTED) */}
          {activeTab === 'J' && canViewSensitive && (
            <div className="p-4 bg-red-50/50 dark:bg-red-950/20 border border-red-200 rounded-xl space-y-3">
              <h4 className="font-bold text-red-800 dark:text-red-300 text-xs flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                HÌNH THỨC KỶ LUẬT (DỮ LIỆU BẢO MẬT HẠN CHẾ ACCESS)
              </h4>
              {employee.disciplines.length === 0 ? (
                <p className="text-xs text-emerald-700 font-medium p-2">Không có hình thức kỷ luật nào trong quá trình công tác.</p>
              ) : (
                employee.disciplines.map((dc) => (
                  <div key={dc.id} className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-red-200">
                    <div className="font-bold text-red-600">{dc.form}</div>
                    <div className="text-slate-600 text-[11px]">Cơ quan ban hành: {dc.authority}</div>
                    <div className="text-slate-500 text-[10px]">Lý do: {dc.reason}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB K: FAMILY MEMBERS (PROTECTED) */}
          {activeTab === 'K' && canViewSensitive && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                  QUAN HỆ GIA ĐÌNH VÀ THÂN NHÂN (MỤC 28 - MẪU 2C-BNV)
                </h4>
              </div>

              {/* Side A: Bản thân */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-600"></span>
                  a/ Về bên bản thân (Bố, Mẹ, Vợ/Chồng, Con, Anh chị em):
                </div>
                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                        <th className="p-2 border">Họ và tên</th>
                        <th className="p-2 border">Quan hệ</th>
                        <th className="p-2 border">Năm sinh</th>
                        <th className="p-2 border">Nghề nghiệp / Nơi làm việc</th>
                        <th className="p-2 border">Quê quán / Nơi ở</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(employee.family?.filter(f => !f.side || f.side === 'Bản thân') || []).length === 0 ? (
                        <tr><td colSpan={5} className="p-3 text-center text-slate-400 italic">Chưa khai báo thân nhân bên bản thân</td></tr>
                      ) : (
                        employee.family.filter(f => !f.side || f.side === 'Bản thân').map((f) => (
                          <tr key={f.id} className="border-b dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-2 border font-bold text-slate-900 dark:text-slate-100 uppercase">{f.fullName}</td>
                            <td className="p-2 border font-medium text-sky-700 dark:text-sky-300">{f.relationship}</td>
                            <td className="p-2 border">{f.birthYear}</td>
                            <td className="p-2 border">{f.occupation} - {f.workplace}</td>
                            <td className="p-2 border text-slate-600 dark:text-slate-300">{f.address}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Side B: Vợ/Chồng */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                  b/ Về bên vợ hoặc chồng (Bố, Mẹ, Anh chị em bên vợ/chồng):
                </div>
                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                        <th className="p-2 border">Họ và tên</th>
                        <th className="p-2 border">Quan hệ</th>
                        <th className="p-2 border">Năm sinh</th>
                        <th className="p-2 border">Nghề nghiệp / Nơi làm việc</th>
                        <th className="p-2 border">Quê quán / Nơi ở</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(employee.family?.filter(f => f.side === 'Vợ/Chồng') || []).length === 0 ? (
                        <tr><td colSpan={5} className="p-3 text-center text-slate-400 italic">Chưa khai báo thân nhân bên vợ/chồng</td></tr>
                      ) : (
                        employee.family.filter(f => f.side === 'Vợ/Chồng').map((f) => (
                          <tr key={f.id} className="border-b dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-2 border font-bold text-slate-900 dark:text-slate-100 uppercase">{f.fullName}</td>
                            <td className="p-2 border font-medium text-purple-700 dark:text-purple-300">{f.relationship}</td>
                            <td className="p-2 border">{f.birthYear}</td>
                            <td className="p-2 border">{f.occupation} - {f.workplace}</td>
                            <td className="p-2 border text-slate-600 dark:text-slate-300">{f.address}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB L: HEALTH & POLICIES */}
          {activeTab === 'L' && canViewSensitive && (
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">THÔNG TIN SỨC KHỎE VÀ THƯƠNG BINH / CHẾ ĐỘ CHÍNH SÁCH</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div><span className="text-slate-400 block">Sức khỏe:</span><strong>{employee.health?.healthStatus || 'Bình thường'}</strong></div>
                <div><span className="text-slate-400 block">Nhóm máu:</span><strong>{employee.health?.bloodType || 'Chưa rõ'}</strong></div>
                <div><span className="text-slate-400 block">Chiều cao / Cân nặng:</span><strong>{employee.health?.heightCm || '—'} cm / {employee.health?.weightKg || '—'} kg</strong></div>
                <div><span className="text-slate-400 block">Diện chính sách:</span><strong className="text-sky-600">{employee.health?.policyCategory || 'Không có'}</strong></div>
              </div>
            </div>
          )}

          {/* TAB M: ATTACHED DOCUMENTS */}
          {activeTab === 'M' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">TÀI LIỆU, FILE SCAN HỒ SƠ CÁN BỘ ĐÍNH KÈM</h4>
              <div className="space-y-2">
                {employee.documents.length === 0 ? (
                  <p className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">Chưa có tệp tài liệu nào được tải lên.</p>
                ) : (
                  employee.documents.map((doc) => (
                    <div key={doc.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="w-6 h-6 text-sky-600" />
                        <div>
                          <div className="font-bold text-xs">{doc.fileName}</div>
                          <div className="text-[10px] text-slate-500">{doc.docType} • Ngày tải lên: {doc.uploadDate} • Người tải: {doc.uploadedBy}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button className="px-2.5 py-1 text-[11px] bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 rounded flex items-center gap-1">
                          <Eye className="w-3 h-3" /> Xem
                        </button>
                        <button className="px-2.5 py-1 text-[11px] bg-sky-600 hover:bg-sky-500 text-white rounded flex items-center gap-1">
                          <Download className="w-3 h-3" /> Tải về
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-100 dark:bg-slate-800/90 border-t border-slate-200 dark:border-slate-700 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 text-slate-800 dark:text-slate-100 rounded-lg transition"
          >
            Đóng cửa sổ
          </button>
        </div>

      </div>
    </div>
  );
};
