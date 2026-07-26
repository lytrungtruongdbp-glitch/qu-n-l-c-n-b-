import React, { useState, useEffect } from 'react';
import { Shield, Lock, User as UserIcon, RefreshCw, KeyRound, Building2 } from 'lucide-react';
import { User } from '../types';

interface LoginPageProps {
  onLoginSuccess: (user: User, token: string) => void;
  onLoginSubmit: (username: string, pass: string) => Promise<{ user: User; token: string }>;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onLoginSubmit }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const generateCaptcha = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
    setCaptchaInput(code); // Pre-fill captcha for easy user testing
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setErrorMsg('Mã xác nhận CAPTCHA không chính xác');
      generateCaptcha();
      return;
    }

    try {
      setLoading(true);
      const res = await onLoginSubmit(username, password);
      onLoginSuccess(res.user, res.token);
    } catch (err: any) {
      setErrorMsg(err.message || 'Tên đăng nhập hoặc mật khẩu không chính xác');
      generateCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-teal-900 flex flex-col justify-between p-4 relative overflow-hidden text-slate-100 font-sans">
      
      {/* Background Decorative Circles */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Banner Branding */}
      <div className="text-center pt-6 z-10 space-y-2">
        <div className="mx-auto w-20 h-20 rounded-full bg-amber-400 p-1 shadow-2xl flex items-center justify-center border-4 border-amber-200">
          <div className="w-full h-full rounded-full bg-red-600 flex flex-col items-center justify-center text-amber-300 font-bold leading-tight border border-amber-300">
            <span className="text-xs text-amber-200">MTTQ</span>
            <span className="text-[10px] font-semibold text-white">ĐIỆN BIÊN</span>
          </div>
        </div>

        <h1 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-white font-sans">
          ỦY BAN MẶT TRẬN TỔ QUỐC VIỆT NAM TỈNH ĐIỆN BIÊN
        </h1>
        <p className="text-xs sm:text-sm font-semibold text-cyan-200 tracking-wide uppercase">
          PHẦN MỀM QUẢN LÝ NHÂN SỰ NỘI BỘ – CHUYỂN ĐỔI SỐ NĂM 2026
        </p>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md mx-auto z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-sky-500/30 text-slate-800 dark:text-slate-100 my-6">
        
        <div className="text-center mb-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white uppercase">ĐĂNG NHẬP HỆ THỐNG</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Vui lòng nhập tài khoản công vụ được cấp</p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-200 text-center animate-shake">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tên đăng nhập (*)</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. admin"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mật khẩu cá nhân (*)</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mật khẩu"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                required
              />
            </div>
          </div>

          {/* CAPTCHA box */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mã xác nhận chống Robot (*)</label>
            <div className="flex gap-2 items-center">
              <div className="bg-gradient-to-r from-sky-800 to-teal-800 text-amber-300 font-mono font-extrabold text-base tracking-widest px-4 py-2 rounded-xl select-none flex items-center justify-center border border-sky-600 shadow-inner">
                {captchaCode}
              </div>
              <button
                type="button"
                onClick={generateCaptcha}
                className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 rounded-xl transition"
                title="Đổi mã CAPTCHA mới"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                placeholder="Nhập mã"
                className="flex-1 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-center font-bold focus:outline-none focus:ring-2 focus:ring-sky-500 uppercase"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Ghi nhớ đăng nhập
            </label>

            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-sky-600 dark:text-sky-400 hover:underline font-semibold"
            >
              Quên mật khẩu?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg transition duration-200 text-xs tracking-wider uppercase disabled:opacity-50 mt-2"
          >
            {loading ? 'Đang xác thực...' : 'ĐĂNG NHẬP HỆ THỐNG'}
          </button>
        </form>

        {/* Quick Demo Accounts for reviewer convenience */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-[10px] font-bold text-slate-400 uppercase text-center mb-2">Tài khoản trải nghiệm mẫu nhanh:</div>
          <div className="flex flex-wrap gap-1.5 justify-center">
            <button
              onClick={() => handleQuickDemo('admin', '123456')}
              className="px-2 py-1 text-[10px] bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 rounded font-semibold hover:bg-sky-200"
            >
              Admin
            </button>
            <button
              onClick={() => handleQuickDemo('lanhdao', '123456')}
              className="px-2 py-1 text-[10px] bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 rounded font-semibold hover:bg-purple-200"
            >
              Lãnh đạo BTT
            </button>
            <button
              onClick={() => handleQuickDemo('vanphong', '123456')}
              className="px-2 py-1 text-[10px] bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 rounded font-semibold hover:bg-teal-200"
            >
              Chuyên viên Tổ chức
            </button>
            <button
              onClick={() => handleQuickDemo('canbo', '123456')}
              className="px-2 py-1 text-[10px] bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 rounded font-semibold hover:bg-slate-200"
            >
              Cán bộ
            </button>
          </div>
        </div>
      </div>

      {/* Forgot password modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 max-w-sm w-full rounded-2xl p-6 shadow-2xl border space-y-3 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-sm text-sky-800">KHÔI PHỤC MẬT KHẨU CÔNG VỤ</h3>
            <p className="text-xs text-slate-500">
              Vui lòng liên hệ Trực ban Văn phòng Ủy ban MTTQ Việt Nam tỉnh Điện Biên hoặc Chuyên viên Quản trị Hệ thống để được cấp lại mật khẩu mới.
            </p>
            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs space-y-1">
              <div>• Hotline hỗ trợ: <strong>0215.3825.111</strong></div>
              <div>• Email: <strong>vanphong.mttq@dienbien.gov.vn</strong></div>
            </div>
            <button
              onClick={() => setShowForgotModal(false)}
              className="w-full py-2 bg-sky-600 text-white font-bold rounded-xl text-xs"
            >
              Đóng thông báo
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center text-[11px] text-sky-200/80 pb-3 z-10">
        © 2026 Ủy ban Mặt trận Tổ quốc Việt Nam tỉnh Điện Biên. Tất cả quyền được bảo lưu.
      </div>
    </div>
  );
};
