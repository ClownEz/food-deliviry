import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { Order, User } from '../types';
import ProtectedRoute from '../components/ProtectedRoute';

const statusLabels: Record<string, string> = {
  pending: 'Ожидает',
  confirmed: 'Подтверждён',
  preparing: 'Готовится',
  delivering: 'В пути',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const location = useLocation();
  const orderPlaced = location.state?.orderPlaced;
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  useEffect(() => {
    api<Order[]>('/orders')
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      {orderPlaced && (
        <div className="mb-8 rounded-lg bg-green-50 p-4 text-sm text-green-700 animate-slide-up" role="alert">
          <strong>Заказ оформлен!</strong> Мы начали готовить. Следите за статусом ниже.
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
              {user?.name?.charAt(0)}
            </span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
          </div>
          <button onClick={logout} className="btn-secondary !px-4 !py-2 text-xs">
            Выйти
          </button>
        </div>

        <hr className="my-6 border-gray-200" />

        {editing ? (
          <div className="space-y-4">
            {(['name', 'email', 'phone', 'address'] as const).map((field) => (
              <div key={field}>
                <label htmlFor={field} className="block text-sm font-medium text-gray-700 capitalize">
                  {field === 'name' ? 'Имя' : field === 'email' ? 'Email' : field === 'phone' ? 'Телефон' : 'Адрес'}
                </label>
                <input
                  id={field}
                  type={field === 'email' ? 'email' : 'text'}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className="input-field mt-1"
                />
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={async () => {
                try {
                  const updated = await api<User>('/auth/me', {
                    method: 'PUT',
                    body: JSON.stringify(form),
                  });
                  updateUser(updated);
                  setEditing(false);
                } catch (e) {
                  alert(e instanceof Error ? e.message : 'Ошибка');
                }
              }} className="btn-primary">
                Сохранить
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary">
                Отмена
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: 'Телефон', value: user?.phone },
              { label: 'Адрес', value: user?.address },
              { label: 'Email', value: user?.email },
              { label: 'Бонусы', value: user ? `${user.bonus_balance} Br` : '0 Br' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-sm font-medium text-gray-900">{value}</p>
              </div>
            ))}
            <button onClick={() => setEditing(true)} className="btn-secondary !px-4 !py-2 text-xs self-end">
              Редактировать
            </button>
          </div>
        )}
      </div>

      <h2 className="mt-12 text-xl font-bold text-gray-900">История заказов</h2>
      {loading ? (
        <p className="mt-4 text-gray-400">Загрузка заказов...</p>
      ) : orders.length === 0 ? (
        <p className="mt-4 text-gray-500">У вас пока нет заказов</p>
      ) : (
        <div className="mt-4 space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card p-5 transition-all hover:shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-gray-900">Заказ №{order.id}</span>
                  <span className="ml-3 text-xs text-gray-400">
                    {new Date(order.created_at).toLocaleDateString('ru-RU')}
                  </span>
                </div>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    order.status === 'delivered'
                      ? 'bg-green-100 text-green-700'
                      : order.status === 'preparing'
                      ? 'bg-blue-100 text-blue-700'
                      : order.status === 'cancelled'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {statusLabels[order.status] || order.status}
                </span>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                {order.items?.map((i) => i.dish?.name).join(', ')}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <span className="font-semibold text-gray-900">{order.total.toFixed(2)} Br</span>
                {order.delivery_fee > 0 && (
                  <span className="text-gray-500">Доставка: {order.delivery_fee.toFixed(2)} Br</span>
                )}
                {order.distance_km > 0 && (
                  <span className="text-gray-500">{order.distance_km.toFixed(1)} км</span>
                )}
                {order.bonus_earned > 0 && (
                  <span className="text-green-600">+{order.bonus_earned.toFixed(2)} бонусов</span>
                )}
                {order.bonus_used > 0 && (
                  <span className="text-purple-600">-{order.bonus_used.toFixed(2)} бонусов</span>
                )}
                {order.promo_discount > 0 && (
                  <span className="text-green-600">Скидка {order.promo_discount}%</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  );
}
