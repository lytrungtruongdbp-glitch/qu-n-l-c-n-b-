import React, { useState } from 'react';
import {
  X,
  Upload,
  Link,
  Sparkles,
  Check,
  RefreshCw,
  Image as ImageIcon,
  ShieldCheck,
  Eye,
  Info
} from 'lucide-react';
import { SystemSettings } from '../types';

interface LogoChangeModalProps {
  settings: SystemSettings;
  onUpdateSettings: (s: Partial<SystemSettings>) => void;
  onClose: () => void;
}

// Preset Logos (High resolution SVG/Canvas base64 data URLs)
const PRESET_LOGOS = [
  {
    id: 'mttq-red-gold',
    name: 'Logo MTTQ Điện Biên (Đỏ - Vàng Truyền thống)',
    description: 'Huy hiệu viền vàng, nền đỏ truyền thống với hoa văn Mặt trận Tổ quốc Việt Nam',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="%23d97706" stroke="%23fef08a" stroke-width="3"/><circle cx="50" cy="50" r="40" fill="%23dc2626" stroke="%23fef08a" stroke-width="2"/><circle cx="50" cy="50" r="28" fill="none" stroke="%23fef08a" stroke-width="1.5" stroke-dasharray="2,2"/><text x="50" y="44" font-family="sans-serif" font-weight="900" font-size="14" fill="%23fef08a" text-anchor="middle">MTTQ</text><text x="50" y="58" font-family="sans-serif" font-weight="bold" font-size="10" fill="%23ffffff" text-anchor="middle">ĐIỆN BIÊN</text><polygon points="50,18 53,26 62,26 55,31 57,39 50,34 43,39 45,31 38,26 47,26" fill="%23fef08a"/></svg>'
  },
  {
    id: 'mttq-gold-premium',
    name: 'Logo MTTQ Tỉnh Điện Biên (Kim loại Vàng Sang Trọng)',
    description: 'Huy hiệu thiết kế sắc vàng kim loại nổi bật, phù hợp cho tiêu đề báo cáo in ấn',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="url(%23goldGrad)" stroke="%23fef08a" stroke-width="3"/><defs><linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23fbbf24"/><stop offset="50%" stop-color="%23d97706"/><stop offset="100%" stop-color="%2392400e"/></linearGradient></defs><circle cx="50" cy="50" r="38" fill="%23991b1b" stroke="%23fef08a" stroke-width="2"/><text x="50" y="45" font-family="sans-serif" font-weight="900" font-size="15" fill="%23fef08a" text-anchor="middle">MTTQ</text><text x="50" y="60" font-family="sans-serif" font-weight="800" font-size="11" fill="%23ffffff" text-anchor="middle">ĐIỆN BIÊN</text><circle cx="50" cy="50" r="45" fill="none" stroke="%23fef08a" stroke-width="1"/></svg>'
  },
  {
    id: 'mttq-blue-tech',
    name: 'Logo Khối Ban Ngành (Xanh Hiện Đại)',
    description: 'Huy hiệu viền xanh ngọc bích phong cách công nghệ chuyển đổi số',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="%230284c7" stroke="%23e0f2fe" stroke-width="3"/><circle cx="50" cy="50" r="40" fill="%230369a1" stroke="%2338bdf8" stroke-width="2"/><text x="50" y="44" font-family="sans-serif" font-weight="900" font-size="14" fill="%23ffffff" text-anchor="middle">MTTQ</text><text x="50" y="58" font-family="sans-serif" font-weight="bold" font-size="10" fill="%237dd3fc" text-anchor="middle">ĐIỆN BIÊN</text></svg>'
  },
  {
    id: 'mttq-dienbien-badge',
    name: 'Huy Hiệu Hoa Sen & Mặt Trận Tỉnh Điện Biên',
    description: 'Huy hiệu tròn biểu tượng hoa sen và ngọn cờ Điện Biên Phủ anh hùng',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="%23b91c1c" stroke="%23fef08a" stroke-width="3"/><path d="M20,65 Q50,30 80,65 Q50,85 20,65 Z" fill="%23fef08a" opacity="0.4"/><text x="50" y="46" font-family="sans-serif" font-weight="900" font-size="16" fill="%23fef08a" text-anchor="middle">MTTQ</text><text x="50" y="62" font-family="sans-serif" font-weight="800" font-size="11" fill="%23ffffff" text-anchor="middle">ĐIỆN BIÊN</text></svg>'
  }
];

export const LogoChangeModal: React.FC<LogoChangeModalProps> = ({
  settings,
  onUpdateSettings,
  onClose
}) => {
  const [logoInputType, setLogoInputType] = useState<'PRESET' | 'UPLOAD' | 'URL'>('UPLOAD');
  const [selectedLogoUrl, setSelectedLogoUrl] = useState<string>(settings.logoUrl || '');
  const [urlInputValue, setUrlInputValue] = useState<string>(settings.logoUrl || '');
  const [uploadFileName, setUploadFileName] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Handle local image file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Vui lòng chọn tệp định dạng hình ảnh (PNG, JPG, SVG, WEBP, GIF)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Kích thước ảnh vượt quá 5MB. Vui lòng chọn tệp nhỏ hơn để đảm bảo tốc độ tải trang');
      return;
    }

    setErrorMsg('');
    setUploadFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64Result = evt.target?.result as string;
      if (base64Result) {
        setSelectedLogoUrl(base64Result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save changes
  const handleSaveLogo = () => {
    let finalUrl = selectedLogoUrl;
    if (logoInputType === 'URL') {
      finalUrl = urlInputValue.trim();
    }

    onUpdateSettings({ logoUrl: finalUrl });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  // Revert / Reset to Default
  const handleResetToDefault = () => {
    setSelectedLogoUrl('');
    setUrlInputValue('');
    setUploadFileName('');
    onUpdateSettings({ logoUrl: '' });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-900 via-sky-900 to-teal-800 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-400 text-slate-900 rounded-xl shadow font-bold">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-tight">CẤU HÌNH & THAY ĐỔI LOGO BIỂU TRƯNG CƠ QUAN</h3>
              <p className="text-[11px] text-cyan-200">
                Ủy ban Mặt trận Tổ quốc Việt Nam tỉnh Điện Biên
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition text-sky-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto text-xs flex-1">
          {/* Toast feedback */}
          {saveSuccess && (
            <div className="p-3 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 animate-bounce">
              <Check className="w-4 h-4" />
              <span>Đã lưu thành công cấu hình Logo mới! Đang áp dụng toàn hệ thống...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 rounded-xl text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Mode Switcher Tabs */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl font-bold">
            <button
              onClick={() => setLogoInputType('UPLOAD')}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
                logoInputType === 'UPLOAD'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Upload className="w-4 h-4" /> Tải tệp từ Máy tính
            </button>
            <button
              onClick={() => setLogoInputType('PRESET')}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
                logoInputType === 'PRESET'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4" /> Mẫu Logo chuẩn
            </button>
            <button
              onClick={() => setLogoInputType('URL')}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
                logoInputType === 'URL'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Link className="w-4 h-4" /> Nhập URL hình ảnh
            </button>
          </div>

          {/* TAB 1: UPLOAD FILE */}
          {logoInputType === 'UPLOAD' && (
            <div className="space-y-3">
              <label className="block border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-sky-500 dark:hover:border-sky-400 rounded-2xl p-6 text-center cursor-pointer bg-slate-50 dark:bg-slate-800/40 hover:bg-sky-50/50 dark:hover:bg-slate-800 transition">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="w-12 h-12 mx-auto rounded-full bg-sky-100 dark:bg-sky-950/80 text-sky-600 flex items-center justify-center mb-2">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                  Kéo thả tệp ảnh vào đây hoặc nhấp để tải ảnh lên
                </div>
                <p className="text-slate-400 text-[11px] mt-1">
                  Hỗ trợ định dạng PNG, JPG, WEBP, SVG (Khuyến nghị ảnh vuông có phông nền trong suốt PNG)
                </p>
                {uploadFileName && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-sky-100 text-sky-800 font-mono font-bold rounded-lg text-xs">
                    <Check className="w-3.5 h-3.5 text-sky-600" />
                    Tệp đã chọn: {uploadFileName}
                  </div>
                )}
              </label>
            </div>
          )}

          {/* TAB 2: PRESETS */}
          {logoInputType === 'PRESET' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESET_LOGOS.map((preset) => {
                const isSelected = selectedLogoUrl === preset.url;
                return (
                  <div
                    key={preset.id}
                    onClick={() => setSelectedLogoUrl(preset.url)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 ring-2 ring-sky-500/30'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-sky-300'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.name}
                      className="w-12 h-12 object-contain shrink-0 rounded-full shadow-sm bg-slate-100 p-0.5 border"
                    />
                    <div className="flex-1">
                      <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
                        <span>{preset.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                        {preset.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: URL INPUT */}
          {logoInputType === 'URL' && (
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Đường dẫn liên kết hình ảnh Logo (URL HTTP/HTTPS hoặc Data URI)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://example.com/logo-mttq-dienbien.png"
                    value={urlInputValue}
                    onChange={(e) => {
                      setUrlInputValue(e.target.value);
                      setSelectedLogoUrl(e.target.value);
                    }}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* REALTIME PREVIEW CONTAINER */}
          <div className="p-4 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-sky-600" />
                XEM TRƯỚC HÌNH ẢNH LOGO HIỂN THỊ TRÊN CÁC GIAO DIỆN
              </span>
              <span className="text-[11px] text-slate-400">Xem trước trực tiếp</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Header Blue Preview */}
              <div className="p-3 bg-gradient-to-r from-blue-900 via-sky-900 to-teal-800 text-white rounded-xl shadow flex items-center gap-2.5">
                {selectedLogoUrl ? (
                  <img
                    src={selectedLogoUrl}
                    alt="Preview Header Logo"
                    className="w-10 h-10 object-contain rounded-full shadow-md bg-white/10 p-0.5 border border-amber-300 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-amber-400 p-0.5 shadow-md flex items-center justify-center shrink-0 border-2 border-amber-200">
                    <div className="w-full h-full rounded-full bg-red-600 flex items-center justify-center text-amber-300 font-bold text-[9px] text-center">
                      MTTQ
                    </div>
                  </div>
                )}
                <div className="overflow-hidden">
                  <div className="text-[10px] font-bold truncate">MTTQ TỈNH ĐIỆN BIÊN</div>
                  <div className="text-[9px] text-cyan-200 truncate">Thanh Tiêu đề (Header)</div>
                </div>
              </div>

              {/* Light Theme Card Preview */}
              <div className="p-3 bg-white text-slate-900 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2.5">
                {selectedLogoUrl ? (
                  <img
                    src={selectedLogoUrl}
                    alt="Preview Light Logo"
                    className="w-10 h-10 object-contain rounded-full shadow-sm bg-slate-50 p-0.5 border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-amber-400 p-0.5 shadow-md flex items-center justify-center shrink-0 border-2 border-amber-200">
                    <div className="w-full h-full rounded-full bg-red-600 flex items-center justify-center text-amber-300 font-bold text-[9px] text-center">
                      MTTQ
                    </div>
                  </div>
                )}
                <div className="overflow-hidden">
                  <div className="text-[10px] font-bold truncate">Mẫu In Văn Bản (A4)</div>
                  <div className="text-[9px] text-slate-500 truncate">Nền Sáng Chuẩn</div>
                </div>
              </div>

              {/* Dark Theme Card Preview */}
              <div className="p-3 bg-slate-950 text-slate-100 rounded-xl border border-slate-800 shadow-sm flex items-center gap-2.5">
                {selectedLogoUrl ? (
                  <img
                    src={selectedLogoUrl}
                    alt="Preview Dark Logo"
                    className="w-10 h-10 object-contain rounded-full shadow-sm bg-slate-900 p-0.5 border border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-amber-400 p-0.5 shadow-md flex items-center justify-center shrink-0 border-2 border-amber-200">
                    <div className="w-full h-full rounded-full bg-red-600 flex items-center justify-center text-amber-300 font-bold text-[9px] text-center">
                      MTTQ
                    </div>
                  </div>
                )}
                <div className="overflow-hidden">
                  <div className="text-[10px] font-bold truncate">Chế độ Tối (Dark)</div>
                  <div className="text-[9px] text-slate-400 truncate">Nền Tối Bảo vệ Mắt</div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 rounded-xl text-[11px] flex items-start gap-2 border border-sky-100 dark:border-sky-900">
            <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <span>
              Logo mới sẽ tự động đồng bộ trên thanh Tiêu đề chính, giao diện Hồ sơ, Tiêu đề phiếu In Lý lịch Sơ yếu và toàn bộ báo cáo xuất bản.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="px-3.5 py-2 font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition flex items-center gap-1.5 text-xs"
            title="Khôi phục logo mặc định của hệ thống"
          >
            <RefreshCw className="w-4 h-4" /> Khôi phục Logo gốc
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-300 transition text-xs"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              onClick={handleSaveLogo}
              className="px-5 py-2 font-bold bg-sky-600 hover:bg-sky-500 text-white rounded-xl shadow-lg transition text-xs flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Lưu cấu hình Logo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
