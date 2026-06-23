import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-50" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2 text-lg font-bold text-brand-600">
              <span aria-hidden="true">🍕</span>
              FoodExpress
            </Link>
            <p className="mt-3 text-sm text-gray-500">
              Доставка вкусной еды за 30–60 минут. Всё готовим из свежих продуктов.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Меню</h3>
            <ul className="mt-4 space-y-3">
              {[
                { to: '/menu?category=salads', label: 'Салаты' },
                { to: '/menu?category=soups', label: 'Супы' },
                { to: '/menu?category=main', label: 'Горячее' },
                { to: '/menu?category=pizza', label: 'Пицца' },
                { to: '/menu?category=burgers', label: 'Бургеры' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-gray-500 transition-colors hover:text-brand-500">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Информация</h3>
            <ul className="mt-4 space-y-3">
              {[
                { to: '/about', label: 'О нас' },
                { to: '/delivery', label: 'Условия доставки' },
                { to: '/payment', label: 'Оплата' },
                { to: '/refund', label: 'Возврат' },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-gray-500 transition-colors hover:text-brand-500">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Контакты</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a href="tel:+74951234567" className="text-sm text-gray-500 transition-colors hover:text-brand-500">
                  +7 (495) 123-45-67
                </a>
              </li>
              <li>
                <a href="mailto:info@foodexpress.ru" className="text-sm text-gray-500 transition-colors hover:text-brand-500">
                  info@foodexpress.ru
                </a>
              </li>
              <li className="text-sm text-gray-500">
                г. Москва, ул. Тверская, д. 5
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-200 pt-6 text-center">
          <p className="text-xs text-gray-400">
            &copy; {currentYear} FoodExpress. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  );
}
