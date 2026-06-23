import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Dish } from '../types';
import DishCard from '../components/DishCard';

const steps = [
  { icon: '📋', title: 'Выберите блюда', desc: 'Посмотрите меню и добавьте понравившиеся блюда в корзину' },
  { icon: '📞', title: 'Оформите заказ', desc: 'Укажите адрес доставки и удобное время' },
  { icon: '🚚', title: 'Получите доставку', desc: 'Курьер привезёт заказ от 30 минут' },
];

const features = [
  { icon: '🥗', title: 'Только свежие продукты', desc: 'Готовим из фермерских продуктов ежедневно' },
  { icon: '⏱', title: 'Быстрая доставка', desc: 'Доставляем за 30–60 минут в любую точку города' },
  { icon: '♻️', title: 'Эко-упаковка', desc: 'Упаковываем заказы в биоразлагаемые материалы' },
  { icon: '🎁', title: 'Программа лояльности', desc: 'Копите баллы и получайте скидки до 20%' },
];

export default function Home() {
  const [popularDishes, setPopularDishes] = useState<Dish[]>([]);

  useEffect(() => {
    api<Dish[]>('/dishes').then((dishes) => {
      const popular = dishes
        .filter((d) => d.tags?.some((t) => ['популярное', 'хит'].includes(t)))
        .slice(0, 4);
      setPopularDishes(popular);
    }).catch(() => {});
  }, []);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-fade-in">
              <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
                Доставка от 30 минут
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                Вкусная еда{' '}
                <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
                  у вас дома
                </span>
              </h1>
              <p className="mt-6 text-lg text-gray-600 leading-relaxed">
                Закажите любимые блюда из ресторанов с бесплатной доставкой.
                Готовим из свежих продуктов с любовью.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/menu" className="btn-primary text-base">
                  Смотреть меню
                </Link>
                <a href="#how-it-works" className="btn-secondary text-base">
                  Как это работает
                </a>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-green-500">✓</span> 5000+ заказов
                </span>
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-green-500">✓</span> 4.8 ★ рейтинг
                </span>
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-green-500">✓</span> Бесплатная доставка
                </span>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=500&fit=crop"
                alt="Фото вкусной еды"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-4 -left-4 rounded-xl bg-white p-4 shadow-lg animate-slide-up">
                <p className="text-sm font-semibold text-gray-900">Счастливые клиенты</p>
                <p className="mt-1 text-2xl font-bold text-brand-500">4.8 ★</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">Как это работает</h2>
          <p className="mx-auto mt-4 max-w-lg text-center text-gray-500">
            Всего три простых шага
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="card p-8 text-center transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <span aria-hidden="true" className="inline-block text-5xl">{step.icon}</span>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm text-gray-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Популярные блюда</h2>
              <p className="mt-2 text-gray-500">Самое любимое у наших гостей</p>
            </div>
            <Link to="/menu" className="btn-secondary hidden sm:inline-flex">
              Все меню
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularDishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} />
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link to="/menu" className="btn-secondary">
              Все меню
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">Почему выбирают нас</h2>
          <p className="mx-auto mt-4 max-w-lg text-center text-gray-500">
            Заботимся о вас на каждом этапе
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="card p-6 text-center transition-all duration-300 hover:-translate-y-1">
                <span aria-hidden="true" className="inline-block text-4xl">{f.icon}</span>
                <h3 className="mt-3 text-sm font-semibold text-gray-900">{f.title}</h3>
                <p className="mt-1 text-xs text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-brand-500 to-brand-700 py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white">Готовы попробовать?</h2>
          <p className="mx-auto mt-4 max-w-lg text-brand-100">
            Закажите первый заказ и получите скидку 10% на доставку
          </p>
          <Link
            to="/menu"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-8 py-4 text-base font-semibold text-brand-600 shadow-lg transition-all duration-200 hover:bg-brand-50 active:scale-[0.97]"
          >
            Перейти в меню
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
