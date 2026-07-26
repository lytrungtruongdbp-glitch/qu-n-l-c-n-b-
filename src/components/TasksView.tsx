import React, { useState } from 'react';
import { CheckSquare, Plus, Clock, AlertTriangle, CheckCircle, Save, X } from 'lucide-react';
import { Task, Employee } from '../types';
import { formatDate } from '../utils/helpers';

interface TasksViewProps {
  tasks: Task[];
  employees: Employee[];
  onCreateTask: (task: Partial<Task>) => void;
  onUpdateTask: (id: string, task: Partial<Task>) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  employees,
  onCreateTask,
  onUpdateTask
}) => {
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('CAO');
  const [dueDate, setDueDate] = useState('2026-08-15');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === assigneeId);

    onCreateTask({
      title,
      description,
      assignedToEmployeeId: emp?.id,
      assignedToEmployeeName: emp?.fullName || 'Phòng chuyên môn',
      assignedBy: 'Lãnh đạo Ban Thường trực',
      dueDate,
      priority,
      status: 'ĐANG_THỰC_HIỆN',
      progressPercent: 0
    });

    setShowModal(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-sky-600" />
            QUẢN LÝ NHIỆM VỤ, CÔNG TÁC & TIẾN ĐỘ THỰC HIỆN
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Giao nhiệm vụ, theo dõi tiến độ công việc chuyên môn, lịch trình công tác của cán bộ
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Giao nhiệm vụ mới
        </button>
      </div>

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map((t) => (
          <div key={t.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                  t.priority === 'KHẨN' ? 'bg-red-100 text-red-800 animate-pulse' :
                  t.priority === 'CAO' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                }`}>
                  Độ ưu tiên: {t.priority}
                </span>

                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  t.status === 'HOÀN_THÀNH' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'
                }`}>
                  {t.status === 'HOÀN_THÀNH' ? 'Hoàn thành' : 'Đang thực hiện'}
                </span>
              </div>

              <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100">{t.title}</h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">{t.description}</p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Cán bộ phụ trách:</span>
                <strong className="text-slate-800 dark:text-slate-200">{t.assignedToEmployeeName}</strong>
              </div>

              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Hạn hoàn thành:</span>
                <strong className="text-amber-600">{formatDate(t.dueDate)}</strong>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-600">
                  <span>Tiến độ:</span>
                  <span>{t.progressPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-sky-600 rounded-full" style={{ width: `${t.progressPercent}%` }} />
                </div>
              </div>

              {t.status !== 'HOÀN_THÀNH' && (
                <button
                  onClick={() => onUpdateTask(t.id, { status: 'HOÀN_THÀNH', progressPercent: 100 })}
                  className="w-full py-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition"
                >
                  Đánh dấu Hoàn thành ✓
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 shadow-2xl border space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base">GIAO NHIỆM VỤ CÔNG TÁC MỚI</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Tên nhiệm vụ (*)</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50 font-semibold" required />
              </div>

              <div>
                <label className="block font-semibold mb-1">Cán bộ phụ trách (*)</label>
                <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50 font-semibold" required>
                  <option value="">-- Chọn cán bộ --</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.fullName} ({e.work.position})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Mức độ ưu tiên</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value as any)} className="w-full p-2 border rounded-lg bg-slate-50 font-bold">
                    <option value="BÌNH_THƯỜNG">Bình thường</option>
                    <option value="CAO">Cao</option>
                    <option value="KHẨN">Khẩn cấp</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Hạn hoàn thành</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50" required />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Nội dung chi tiết</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50" />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 font-semibold bg-slate-200 rounded-xl">Hủy</button>
                <button type="submit" className="px-4 py-2 font-bold bg-sky-600 text-white rounded-xl shadow">Lưu & Giao nhiệm vụ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
