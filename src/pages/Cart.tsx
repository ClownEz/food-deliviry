import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItemComponent from '../components/CartItem';


export default function Cart() {
  const { items, totalItems, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center animate-fade-in">
        <span aria-hidden="true" className="text-6xl">🛒</span>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Корзина пуста</h1>
        <p className="mt-2 text-gray-500">Добавьте блюда из меню</p>
        <Link to="/menu" className="btn-primary mt-6 inline-flex">
          Перейти в меню
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900">Корзина</h1>
      <p className="mt-1 text-gray-500">{totalItems} товара</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <CartItemComponent key={item.dish.id} item={item} />
          ))}
        </div>

        <div>
          <div className="card sticky top-24 p-6">
            <h2 className="text-lg font-semibold text-gray-900">Итого</h2>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Товары ({totalItems} шт.)</span>
                <span>{totalPrice} Br</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Доставка</span>
                <span className="text-green-600">От 0 Br (до 3 км бесплатно)</span>
              </div>
              <hr className="border-gray-200" />
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>К оплате</span>
                <span>{totalPrice} Br</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary mt-6 w-full">
              Оформить заказ
            </Link>
            <Link to="/menu" className="btn-secondary mt-3 w-full">
              Продолжить выбор
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
