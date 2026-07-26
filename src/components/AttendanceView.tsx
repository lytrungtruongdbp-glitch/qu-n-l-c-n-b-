import React, { useState } from 'react';
import { Clock, Calendar, Download, Check, X as XIcon, FileSpreadsheet } from 'lucide-react';
import { Employee } from '../types';

interface AttendanceViewProps {
  employees: Employee[];
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({ employees }) => {
  const [selectedMonth, setSelectedMonth] = useState('07');
  const [selectedYear, setSelectedYear] = useState('2026');

  const daysInMonth = 31;
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-sky-600" />
            BẢNG CHẤM CÔNG VÀ TỔNG HỢP NGÀY CÔNG HÀNG THÁNG
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kê khai chấm công cán bộ, công chức (Ký hiệu: X - Đủ công, P - Khai phép, Ộ - Ôm/Hội nghị)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 font-bold border rounded-lg"
          >
            {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(m => (
              <option key={m} value={m}>Tháng {m}</option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 font-bold border rounded-lg"
          >
            <option value="2026">Năm 2026</option>
            <option value="2025">Năm 2025</option>
          </select>

          <button className="px-3 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow flex items-center gap-1">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Xuất bảng công
          </button>
        </div>
      </div>

      {/* Grid Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b">
                <th className="p-2 border text-left min-w-[160px]">Họ và tên cán bộ</th>
                <th className="p-2 border text-left min-w-[120px]">Đơn vị</th>
                {daysArray.map(d => (
                  <th key={d} className="p-1 border w-7 text-[10px]">{d}</th>
                ))}
                <th className="p-2 border bg-sky-50 dark:bg-sky-950 font-bold text-sky-800">Công X</th>
                <th className="p-2 border bg-amber-50 dark:bg-amber-950 font-bold text-amber-800">Phép P</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => {
                const totalWork = 22;
                const totalLeave = 1;
                return (
                  <tr key={e.id} className="border-b hover:bg-slate-50">
                    <td className="p-2 border text-left font-semibold text-slate-900 dark:text-slate-100">{e.fullName}</td>
                    <td className="p-2 border text-left text-slate-500">{e.work.departmentName}</td>
                    {daysArray.map(d => {
                      const isWeekend = d % 7 === 0 || d % 7 === 6;
                      const isLeave = d === 15;
                      return (
                        <td
                          key={d}
                          className={`p-1 border text-[10px] font-bold ${
                            isWeekend ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' :
                            isLeave ? 'bg-amber-100 text-amber-800' : 'text-emerald-700'
                          }`}
                        >
                          {isWeekend ? 'T7/CN' : isLeave ? 'P' : 'X'}
                        </td>
                      );
                    })}
                    <td className="p-2 border font-extrabold text-sky-700 bg-sky-50/50">{totalWork}</td>
                    <td className="p-2 border font-extrabold text-amber-700 bg-amber-50/50">{totalLeave}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
