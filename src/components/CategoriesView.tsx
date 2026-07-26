import React, { useState } from 'react';
import { ListTree, Plus, Save, X } from 'lucide-react';
import { CategoryItem } from '../types';

interface CategoriesViewProps {
  categories: CategoryItem[];
  onCreateCategory: (item: Partial<CategoryItem>) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({ categories, onCreateCategory }) => {
  const [selectedType, setSelectedType] = useState('CHUC_VU');
  const [showModal, setShowModal] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');

  const filtered = categories.filter(c => c.categoryType === selectedType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateCategory({
      categoryType: selectedType as any,
      code,
      name,
      isActive: true
    });
    setShowModal(false);
    setCode('');
    setName('');
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <ListTree className="w-5 h-5 text-sky-600" />
            DANH MỤC DÙNG CHUNG TOÀN HỆ THỐNG
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý các danh mục chuẩn hóa: Chức vụ, Ngạch công chức, Trình độ chuyên môn, Dân tộc, Tôn giáo
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-3.5 py-2 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Thêm danh mục
        </button>
      </div>

      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto text-xs font-bold pb-2">
        <button onClick={() => setSelectedType('CHUC_VU')} className={`px-3 py-1.5 rounded-lg ${selectedType === 'CHUC_VU' ? 'bg-sky-600 text-white' : 'bg-slate-100'}`}>Chức vụ</button>
        <button onClick={() => setSelectedType('NGACH_CONG_CHUC')} className={`px-3 py-1.5 rounded-lg ${selectedType === 'NGACH_CONG_CHUC' ? 'bg-sky-600 text-white' : 'bg-slate-100'}`}>Ngạch công chức</button>
        <button onClick={() => setSelectedType('TRINH_DO')} className={`px-3 py-1.5 rounded-lg ${selectedType === 'TRINH_DO' ? 'bg-sky-600 text-white' : 'bg-slate-100'}`}>Trình độ CM</button>
        <button onClick={() => setSelectedType('DAN_TOC')} className={`px-3 py-1.5 rounded-lg ${selectedType === 'DAN_TOC' ? 'bg-sky-600 text-white' : 'bg-slate-100'}`}>Dân tộc</button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 font-bold border-b">
              <th className="p-3">Mã danh mục</th>
              <th className="p-3">Tên tên gọi</th>
              <th className="p-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map(c => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="p-3 font-mono font-bold text-sky-700">{c.code}</td>
                <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{c.name}</td>
                <td className="p-3"><span className="px-2 py-0.5 text-[10px] bg-emerald-100 text-emerald-800 font-bold rounded">Hoạt động</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-2xl p-6 shadow-2xl border space-y-4 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base">THÊM MỤC DANH MỤC MỚI</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Mã (*)</label>
                <input type="text" value={code} onChange={(e) => setCode(e.target.value)} className="w-full p-2 border rounded-lg font-mono bg-slate-50" required />
              </div>
              <div>
                <label className="block font-semibold mb-1">Tên hiển thị (*)</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border rounded-lg bg-slate-50" required />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 font-semibold bg-slate-200 rounded-xl">Hủy</button>
                <button type="submit" className="px-4 py-2 font-bold bg-sky-600 text-white rounded-xl shadow">Lưu danh mục</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
