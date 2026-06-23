import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Dish, Category } from '../types';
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

const emptyForm: DishForm = {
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

function AdminPage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<DishForm>(emptyForm);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    api<Dish[]>('/dishes').then(setDishes).catch(() => {});
    api<Category[]>('/dishes/categories').then(setCategories).catch(() => {});
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(emptyForm);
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
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить блюдо?')) return;
    try {
      await api(`/dishes/${id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Управление меню</h1>
        <button onClick={openCreate} className="btn-primary">
          + Добавить блюдо
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {editing ? 'Редактировать блюдо' : 'Новое блюдо'}
          </h2>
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
