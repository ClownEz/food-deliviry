import { Dish } from '../types';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/format';

interface DishCardProps {
  dish: Dish;
}

export default function DishCard({ dish }: DishCardProps) {
  const { addItem } = useCart();

  return (
    <article className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1">
      <div className="relative overflow-hidden">
        <img
          src={dish.image}
          alt={dish.name}
          loading="lazy"
          className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
          {dish.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-gray-700 shadow-sm backdrop-blur"
            >
              {tag}
            </span>
          ))}
          {dish.spicy && (
            <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
              🌶 Острое
            </span>
          )}
          {dish.vegetarian && (
            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
              🌱 Вегетарианское
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-gray-900">{dish.name}</h3>
          <span className="whitespace-nowrap text-xs text-gray-400">{dish.weight}</span>
        </div>
        <p className="mt-1 text-sm text-gray-500 line-clamp-2">{dish.description}</p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-gray-900">{formatPrice(dish.price)}</span>
          <button
            onClick={() => addItem(dish)}
            className="btn-primary !px-4 !py-2 text-xs"
            aria-label={`Добавить ${dish.name} в корзину за ${formatPrice(dish.price)}`}
          >
            В корзину
          </button>
        </div>
      </div>
    </article>
  );
}
