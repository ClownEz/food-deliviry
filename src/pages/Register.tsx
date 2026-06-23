import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('Пароли не совпадают');
      return;
    }
    if (form.password.length < 6) {
      setError('Пароль должен быть минимум 6 символов');
      return;
    }

    setLoading(true);
    try {
      await register(form.name, form.email, form.phone, form.password);
      navigate('/profile', { replace: true });
    } catch {
      setError('Ошибка регистрации. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-16rem)] max-w-md items-center justify-center px-4 py-12 animate-fade-in">
      <div className="w-full">
        <div className="text-center">
          <span aria-hidden="true" className="text-5xl">🍕</span>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Регистрация</h1>
          <p className="mt-2 text-sm text-gray-500">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="font-medium text-brand-500 hover:text-brand-600">
              Войти
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Имя</label>
            <input id="name" type="text" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field mt-1" placeholder="Иван Петров" autoComplete="name" />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700">Email</label>
            <input id="reg-email" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field mt-1" placeholder="ivan@example.com" autoComplete="email" />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Телефон</label>
            <input id="phone" type="tel" required value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field mt-1" placeholder="+7 (999) 123-45-67" autoComplete="tel" />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700">Пароль</label>
            <input id="reg-password" type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field mt-1" placeholder="минимум 6 символов" autoComplete="new-password" />
          </div>

          <div>
            <label htmlFor="confirm" className="block text-sm font-medium text-gray-700">Подтвердите пароль</label>
            <input id="confirm" type="password" required value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              className="input-field mt-1" placeholder="повторите пароль" autoComplete="new-password" />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
      </div>
    </div>
  );
}
