import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Dish, Category, Order, PromoCode } from '../types';
import { formatPrice } from '../lib/format';
import AdminRoute from '../components/AdminRoute';

interface DishForm {
  name: string;
  description: string;
  price: string;
  weight: string;
  image: string;
  category_id: number;
  spicy: boolean;
  vegetarian: boolean;
  tags: string;
}

const emptyDishForm: DishForm = {
  name: '',
  description: '',
  price: '',
  weight: '',
  image: '',
  category_id: 1,
  spicy: false,
  vegetarian: false,
  tags: '',
};

const statusLabels: Record<string, string> = {
  pending: 'Ожидает',
  confirmed: 'Подтверждён',
  preparing: 'Готовится',
  delivering: 'В пути',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

const tabs = [
  { id: 'dishes', label: 'Меню' },
  { id: 'orders', label: 'Заказы' },
  { id: 'promocodes', label: 'Промокоды' },
] as const;

type TabId = typeof tabs[number]['id'];

function AdminPage() {
  const [activeTab, setActiveTab] = useState<TabId>('dishes');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<DishForm>(emptyDishForm);
  const [showForm, setShowForm] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState('');
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [promoForm, setPromoForm] = useState({ code: '', discount_percent: 10, max_uses: 0 });
  const [showPromoForm, setShowPromoForm] = useState(false);

  const loadDishes = () => {
    api<Dish[]>('/dishes').then(setDishes).catch(() => {});
    api<Category[]>('/dishes/categories').then(setCategories).catch(() => {});
  };

  const loadOrders = () => {
    const url = orderFilter ? `/admin/orders?status=${orderFilter}` : '/admin/orders';
    api<Order[]>(url).then(setOrders).catch(() => {});
  };

  const loadPromoCodes = () => {
    api<PromoCode[]>('/admin/promo-codes').then(setPromoCodes).catch(() => {});
  };

  useEffect(() => {
    loadDishes();
  }, []);

  useEffect(() => {
    if (activeTab === 'orders') loadOrders();
    if (activeTab === 'promocodes') loadPromoCodes();
  }, [activeTab, orderFilter]);

  const openCreate = () => {
    setForm(emptyDishForm);
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (dish: Dish) => {
    setForm({
      name: dish.name,
      description: dish.description,
      price: String(dish.price),
      weight: dish.weight,
      image: dish.image,
      category_id: dish.category_id,
      spicy: dish.spicy || false,
      vegetarian: dish.vegetarian || false,
      tags: Array.isArray(dish.tags) ? dish.tags.join(', ') : '',
    });
    setEditing(dish.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    const payload = {
      ...form,
      price: parseFloat(form.price),
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
    };

    try {
      if (editing) {
        await api(`/dishes/${editing}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await api('/dishes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowForm(false);
      loadDishes();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить блюдо?')) return;
    try {
      await api(`/dishes/${id}`, { method: 'DELETE' });
      loadDishes();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error');
    }
  };

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await api(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadOrders();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Административная панель</h1>

      <nav className="flex gap-1 mb-8 border-b border-gray-200" aria-label="Вкладки">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'dishes' && (
        <>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900">Управление меню</h2>
            <button onClick={openCreate} className="btn-primary">
              + Добавить блюдо
            </button>
          </div>

          {showForm && (
            <div className="card p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {editing ? 'Редактировать блюдо' : 'Новое блюдо'}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Название</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Цена</label>
                  <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Вес</label>
                  <input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="input-field mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Категория</label>
                  <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })} className="input-field mt-1">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Описание</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field mt-1" rows={3} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">URL изображения</label>
                  <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input-field mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Теги (через запятую)</label>
                  <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="input-field mt-1" placeholder="популярный, сытный" />
                </div>
                <div className="flex items-end gap-6 pb-2">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" checked={form.spicy} onChange={(e) => setForm({ ...form, spicy: e.target.checked })} className="rounded border-gray-300" />
                    Острое
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" checked={form.vegetarian} onChange={(e) => setForm({ ...form, vegetarian: e.target.checked })} className="rounded border-gray-300" />
                    Вегетарианское
                  </label>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={handleSave} className="btn-primary">Сохранить</button>
                <button onClick={() => setShowForm(false)} className="btn-secondary">Отмена</button>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish) => (
              <div key={dish.id} className="card p-4 flex flex-col">
                <img src={dish.image} alt={dish.name} className="h-36 w-full rounded-lg object-cover mb-3" />
                <h3 className="font-semibold text-gray-900">{dish.name}</h3>
                <p className="text-sm text-gray-500 mt-1 flex-1">{dish.description}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <span className="font-bold text-gray-900">{formatPrice(dish.price)}</span>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(dish)} className="text-sm text-brand-600 hover:text-brand-700">Ред.</button>
                    <button onClick={() => handleDelete(dish.id)} className="text-sm text-red-600 hover:text-red-700">Удал.</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'promocodes' && (
        <>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900">Управление промокодами</h2>
            <button onClick={() => { setPromoForm({ code: '', discount_percent: 10, max_uses: 0 }); setShowPromoForm(true); }} className="btn-primary">
              + Добавить промокод
            </button>
          </div>

          {showPromoForm && (
            <div className="card p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Новый промокод</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Код</label>
                  <input value={promoForm.code} onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value })} className="input-field mt-1" placeholder="SUMMER20" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Скидка (%)</label>
                  <input type="number" min={1} max={100} value={promoForm.discount_percent} onChange={(e) => setPromoForm({ ...promoForm, discount_percent: Number(e.target.value) })} className="input-field mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Макс. использований (0 = без лимита)</label>
                  <input type="number" min={0} value={promoForm.max_uses} onChange={(e) => setPromoForm({ ...promoForm, max_uses: Number(e.target.value) })} className="input-field mt-1" />
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={async () => {
                  try {
                    await api<PromoCode>('/admin/promo-codes', {
                      method: 'POST',
                      body: JSON.stringify(promoForm),
                    });
                    setShowPromoForm(false);
                    loadPromoCodes();
                  } catch (e) {
                    alert(e instanceof Error ? e.message : 'Error');
                  }
                }} className="btn-primary">Сохранить</button>
                <button onClick={() => setShowPromoForm(false)} className="btn-secondary">Отмена</button>
              </div>
            </div>
          )}

          {promoCodes.length === 0 ? (
            <p className="text-gray-500 text-center py-12">Промокодов пока нет</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500">
                    <th className="text-left pb-3">Код</th>
                    <th className="text-left pb-3">Скидка</th>
                    <th className="text-center pb-3">Использований</th>
                    <th className="text-center pb-3">Статус</th>
                    <th className="text-right pb-3">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {promoCodes.map((p) => (
                    <tr key={p.id} className="border-b border-gray-100">
                      <td className="py-3 font-medium text-gray-900">{p.code}</td>
                      <td className="py-3">{p.discount_percent}%</td>
                      <td className="py-3 text-center">{p.current_uses}{p.max_uses > 0 ? ` / ${p.max_uses}` : ''}</td>
                      <td className="py-3 text-center">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {p.is_active ? 'Активен' : 'Отключён'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={async () => {
                            try {
                              await api(`/admin/promo-codes/${p.id}/toggle`, { method: 'PATCH' });
                              loadPromoCodes();
                            } catch (e) {
                              alert(e instanceof Error ? e.message : 'Error');
                            }
                          }} className="text-sm text-brand-600 hover:text-brand-700">
                            {p.is_active ? 'Выкл' : 'Вкл'}
                          </button>
                          <button onClick={async () => {
                            if (!confirm(`Удалить промокод "${p.code}"?`)) return;
                            try {
                              await api(`/admin/promo-codes/${p.id}`, { method: 'DELETE' });
                              loadPromoCodes();
                            } catch (e) {
                              alert(e instanceof Error ? e.message : 'Error');
                            }
                          }} className="text-sm text-red-600 hover:text-red-700">Удал.</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {activeTab === 'orders' && (
        <>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900">Управление заказами</h2>
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="input-field w-44"
              aria-label="Фильтр по статусу"
            >
              <option value="">Все статусы</option>
              {Object.entries(statusLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-12">Заказов пока нет</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="card p-6">
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500">
                        Заказ №{order.id} •{' '}
                        {new Date(order.created_at).toLocaleString('ru-RU')}
                      </p>
                      <p className="text-sm text-gray-500">
                        Клиент: ID {order.user_id} •{' '}
                        {order.phone} • {order.delivery_address}
                      </p>
                      <p className="text-sm text-gray-500">
                        Оплата: {order.payment_method}
                        {order.comment && ` • Комментарий: ${order.comment}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        order.status === 'preparing' || order.status === 'delivering' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {statusLabels[order.status] || order.status}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="input-field w-36 text-sm"
                        aria-label="Изменить статус"
                      >
                        {Object.entries(statusLabels).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-gray-500">
                          <th className="text-left pb-2">Блюдо</th>
                          <th className="text-center pb-2">Кол-во</th>
                          <th className="text-right pb-2">Цена</th>
                          <th className="text-right pb-2">Сумма</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items?.map((item) => (
                          <tr key={item.id} className="border-t border-gray-50">
                            <td className="py-2 text-gray-900">{item.dish?.name || `Блюдо #${item.dish_id}`}</td>
                            <td className="py-2 text-center text-gray-600">{item.quantity}</td>
                            <td className="py-2 text-right text-gray-600">{formatPrice(item.price)}</td>
                            <td className="py-2 text-right font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        {order.delivery_fee > 0 && (
                          <tr className="border-t border-gray-100">
                            <td colSpan={3} className="pt-2 text-right text-sm text-gray-600">Доставка ({order.distance_km.toFixed(1)} км):</td>
                            <td className="pt-2 text-right text-sm text-gray-600">{formatPrice(order.delivery_fee)}</td>
                          </tr>
                        )}
                        {order.bonus_used > 0 && (
                          <tr className="border-t border-gray-100">
                            <td colSpan={3} className="pt-2 text-right text-sm text-purple-600">Списано бонусов:</td>
                            <td className="pt-2 text-right text-sm text-purple-600">-{formatPrice(order.bonus_used)}</td>
                          </tr>
                        )}
                        {order.promo_discount > 0 && (
                          <tr className="border-t border-gray-100">
                            <td colSpan={3} className="pt-2 text-right text-sm text-green-600">Скидка ({order.promo_discount}%):</td>
                            <td className="pt-2 text-right text-sm text-green-600">
                              -{formatPrice(order.items ? order.items.reduce((s, i) => s + i.price * i.quantity, 0) * order.promo_discount / 100 : 0)}
                            </td>
                          </tr>
                        )}
                        <tr className="border-t border-gray-200">
                          <td colSpan={3} className="pt-3 text-right font-semibold text-gray-900">Итого:</td>
                          <td className="pt-3 text-right font-bold text-gray-900">{formatPrice(order.total)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function Admin() {
  return (
    <AdminRoute>
      <AdminPage />
    </AdminRoute>
  );
}
