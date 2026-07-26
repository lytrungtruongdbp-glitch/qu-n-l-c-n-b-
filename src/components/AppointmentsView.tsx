import React, { useState } from 'react';
import { UserCheck, Clock, AlertCircle, ShieldAlert, Award, Calendar } from 'lucide-react';
import { Employee } from '../types';
import { calculateRetirementInfo, formatDate } from '../utils/helpers';

interface AppointmentsViewProps {
  employees: Employee[];
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({ employees }) => {
  const [activeTab, setActiveTab] = useState<'RETIREMENT' | 'APPOINTMENTS' | 'PLANNING'>('RETIREMENT');

  const retirementList = employees.map(e => ({
    employee: e,
    info: calculateRetirementInfo(e.dob, e.gender)
  })).filter(item => item.info.status === 'SAP_NGHI_HUU' || item.info.monthsRemaining <= 60);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-sky-600" />
            QUY HOẠCH CÁN BỘ, BỔ NHIỆM & CẢNH BÁO MỐC NGHỈ HƯU
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi lộ trình nghỉ hưu tự động theo Nghị định 135/2020/NĐ-CP, quy hoạch lãnh đạo quản lý và bổ nhiệm lại
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('RETIREMENT')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'RETIREMENT' ? 'bg-purple-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Mốc nghỉ hưu (60 tháng)
          </button>
          <button
            onClick={() => setActiveTab('APPOINTMENTS')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'APPOINTMENTS' ? 'bg-sky-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Sắp hết nhiệm kỳ bổ nhiệm
          </button>
        </div>
      </div>

      {/* Retirement View */}
      {activeTab === 'RETIREMENT' && (
        <div className="space-y-4">
          <div className="p-4 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 rounded-2xl flex items-center gap-3 text-purple-900 dark:text-purple-200 text-xs">
            <Clock className="w-5 h-5 text-purple-600 shrink-0" />
            <div>
              <strong className="font-bold">Hệ thống thông báo tự động: </strong>
              Cảnh báo cán bộ tiếp cận mốc nghỉ hưu theo các chu kỳ: <strong>60 tháng, 36 tháng, 24 tháng, 12 tháng, 6 tháng và 3 tháng</strong> để Ban Thường trực chủ động quy hoạch nhân sự thay thế và làm thủ tục nghỉ hưu theo quy định.
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b">
                  <th className="p-3">Mã & Cán bộ</th>
                  <th className="p-3">Chức vụ & Đơn vị</th>
                  <th className="p-3">Ngày sinh & Giới tính</th>
                  <th className="p-3">Tuổi quy định nghỉ hưu</th>
                  <th className="p-3">Thời điểm nghỉ hưu dự kiến</th>
                  <th className="p-3">Thời gian còn lại</th>
                  <th className="p-3">Mốc cảnh báo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {retirementList.map(({ employee, info }) => (
                  <tr key={employee.id} className="hover:bg-purple-50/40">
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{employee.fullName} ({employee.code})</td>
                    <td className="p-3 text-slate-600">{employee.work.position} • {employee.work.departmentName}</td>
                    <td className="p-3 text-slate-700">{formatDate(employee.dob)} ({employee.gender})</td>
                    <td className="p-3 font-semibold text-purple-700">{info.retirementAge} tuổi</td>
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{info.expectedRetirementDate}</td>
                    <td className="p-3 font-extrabold text-purple-700">{info.monthsRemaining} tháng</td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 text-[10px] font-extrabold bg-purple-200 text-purple-900 rounded-lg shadow-sm">
                        🚨 Mốc {info.alertMilestone}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Appointments Renewal View */}
      {activeTab === 'APPOINTMENTS' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 text-xs space-y-3">
          <h3 className="font-bold text-sm text-sky-800">DANH SÁCH CÁN BỘ SẮP HẾT NHIỆM KỲ BỔ NHIỆM LẠI</h3>
          <p className="text-slate-500">Thống kê cán bộ lãnh đạo quản lý sắp hết thời hạn bổ nhiệm 5 năm (60 tháng) cần thực hiện quy trình bổ nhiệm lại.</p>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b">
                  <th className="p-2 border">Họ và tên cán bộ</th>
                  <th className="p-2 border">Chức vụ hiện tại</th>
                  <th className="p-2 border">Quyết định bổ nhiệm số</th>
                  <th className="p-2 border">Dự kiến bổ nhiệm lại</th>
                  <th className="p-2 border">Trạng thái quy trình</th>
                </tr>
              </thead>
              <tbody>
                {employees.filter(e => e.appointments.length > 0).map(e => {
                  const ap = e.appointments[0];
                  return (
                    <tr key={e.id} className="border-b">
                      <td className="p-2 border font-bold">{e.fullName}</td>
                      <td className="p-2 border">{ap.newPosition} ({ap.newDepartment})</td>
                      <td className="p-2 border font-mono">{ap.decisionNo}</td>
                      <td className="p-2 border font-bold text-sky-700">{formatDate(ap.nextAppointmentDate)}</td>
                      <td className="p-2 border"><span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-bold rounded">Đang công tác</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
