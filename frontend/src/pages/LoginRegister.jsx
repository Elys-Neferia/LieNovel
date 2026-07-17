import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginRegister() {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(searchParams.get('mode') !== 'register');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    display_name: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setIsLogin(searchParams.get('mode') !== 'register');
    setError('');
    setSuccess('');
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
        navigate('/');
      } else {
        await register(
          formData.username,
          formData.email,
          formData.password,
          formData.display_name
        );
        setSuccess('Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.');
        setIsLogin(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-16">
      <div className="glass-panel w-full max-w-md rounded-xl p-8 shadow-2xl border border-outline-variant/40">
        <div className="text-center mb-6">
          <h1 className="font-headline-lg text-headline-lg text-primary mb-2">
            {isLogin ? 'Chào mừng trở lại' : 'Tham gia Lumie'}
          </h1>
          <p className="text-body-sm text-on-surface-variant">
            {isLogin
              ? 'Đăng nhập để đọc và sáng tác Light Novel'
              : 'Tạo tài khoản để tự do đăng tải truyện của bạn'}
          </p>
        </div>

        <div className="flex mb-6 bg-surface-container-low rounded-lg p-1 border border-outline-variant/30">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 rounded-md text-ui-small font-medium transition-colors ${
              isLogin ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 rounded-md text-ui-small font-medium transition-colors ${
              !isLogin ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Đăng ký
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-error-container text-on-error-container text-body-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-lg bg-secondary-container text-secondary-fixed text-body-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-ui-small text-on-surface-variant mb-1">Username *</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="vd: tacgia_lumie"
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-ui-small text-on-surface-variant mb-1">Tên hiển thị (Bút danh / Nhóm dịch)</label>
                <input
                  type="text"
                  value={formData.display_name}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  placeholder="vd: Lumie Translation"
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-ui-small text-on-surface-variant mb-1">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-ui-small text-on-surface-variant mb-1">Mật khẩu *</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-ui-medium hover:bg-primary/90 transition-colors shadow-md disabled:opacity-50"
          >
            {submitting ? 'Đang xử lý...' : isLogin ? 'Đăng nhập' : 'Tạo tài khoản'}
          </button>
        </form>
      </div>
    </div>
  );
}