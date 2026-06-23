import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { Order } from '../types';
import ProtectedRoute from '../components/ProtectedRoute';

function CheckoutForm() {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    address: user?.address || '',
    phone: user?.phone || '',
    comment: '',
    payment: 'card' as 'card' | 'cash',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const order = await api<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          delivery_address: form.address,
          phone: form.phone,
          payment_method: form.payment,
          comment: form.comment || null,
        }),
      });

      clearCart();
      navigate('/profile', { state: { orderPlaced: true, orderId: order.id } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при оформлении заказа');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center animate-fade-in">
        <span aria-hidden="true" className="text-6xl">📦</span>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Нечего оформлять</h1>
        <p className="mt-2 text-gray-500">Корзина пуста. Добавьте блюда из меню.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900">Оформление заказа</h1>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700 animate-slide-up" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        <div className="card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Адрес доставки</h2>
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700">
              Адрес
            </label>
            <input
              id="address"
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field mt-1"
              placeholder="г. Москва, ул. Тверская, д. 5, кв. 42"
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
              Телефон
            </label>
            <input
              id="phone"
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field mt-1"
              placeholder="+7 (999) 123-45-67"
            />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Способ оплаты</h2>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
              <input
                type="radio"
                name="payment"
                value="card"
                checked={form.payment === 'card'}
                onChange={() => setForm({ ...form, payment: 'card' })}
                className="h-4 w-4 accent-brand-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-900">Картой онлайн</p>
                <p className="text-xs text-gray-500">Visa, Mastercard, Мир</p>
              </div>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
              <input
                type="radio"
                name="payment"
                value="cash"
                checked={form.payment === 'cash'}
                onChange={() => setForm({ ...form, payment: 'cash' })}
                className="h-4 w-4 accent-brand-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-900">Наличными</p>
                <p className="text-xs text-gray-500">При получении</p>
              </div>
            </label>
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Комментарий к заказу</h2>
          <textarea
            id="comment"
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            className="input-field mt-1 resize-none"
            rows={3}
            placeholder="Например: без лука, позвонить за 10 минут"
          />
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between text-lg font-bold text-gray-900">
            <span>Итого</span>
            <span>{totalPrice} Br</span>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-4 w-full text-base"
          >
            {submitting ? 'Оформляем...' : `Подтвердить заказ — ${totalPrice} Br`}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Checkout() {
  return (
    <ProtectedRoute>
      <CheckoutForm />
    </ProtectedRoute>
  );
}
