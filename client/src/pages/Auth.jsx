
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LockKeyhole,
  Mail,
  User,
  Eye,
  EyeOff,
  NotebookPen,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Auth.css';

export default function Auth() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      // Регистрация нового пользователя
      if (!isLogin) {
        await api.post('/auth/register', {
          name,
          email,
          password,
        });
      }

      // Авторизация
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      // Сохраняем JWT-токен
      localStorage.setItem('token', response.data.token);

      // Получаем информацию о пользователе
      const userResponse = await api.get('/auth/me');

      // Сохраняем пользователя в глобальном состоянии
      setUser(userResponse.data.user);

      // Переходим к заметкам
      navigate('/app', { replace: true });

    } catch (err) {
      localStorage.removeItem('token');
      setUser(null);

      setError(
        err.response?.data?.message ||
        'Не удалось выполнить запрос. Проверь подключение к серверу.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <NotebookPen size={26} />
          </div>
          <h1>Notes</h1>
          <p>Твои мысли. Твой порядок.</p>
        </div>

        <div className="auth-heading">
          <h2>{isLogin ? 'С возвращением!' : 'Создать аккаунт'}</h2>
          <p>
            {isLogin
              ? 'Войди, чтобы продолжить работу'
              : 'Зарегистрируйся и начни вести заметки'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <label className="auth-field">
              <span>Имя</span>
              <div className="auth-input-wrap">
                <User size={18} />
                <input
                  type="text"
                  placeholder="Твоё имя"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <div className="auth-input-wrap">
              <Mail size={18} />
              <input
                type="email"
                placeholder="example@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </label>

          <label className="auth-field">
            <span>Пароль</span>
            <div className="auth-input-wrap">
              <LockKeyhole size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? 'Подождите...'
              : isLogin
                ? 'Войти в аккаунт'
                : 'Зарегистрироваться'}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?'}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
          >
            {isLogin ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </div>

        <div className="auth-footer">
          Notes App © 2026
        </div>
      </div>
    </div>
  );
}
