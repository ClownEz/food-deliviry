import { CartItem as CartItemType } from '../types';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/format';

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-4 transition-colors hover:border-gray-300">
      <img
        src={item.dish.image}
        alt={item.dish.name}
        className="h-20 w-20 flex-shrink-0 rounded-lg object-cover"
      />

      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-gray-900 truncate">{item.dish.name}</h3>
        <p className="mt-0.5 text-sm text-gray-500">{formatPrice(item.dish.price)} × {item.quantity}</p>
        <p className="text-sm font-semibold text-gray-900">
          {item.dish.price * item.quantity} Br
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-lg border border-gray-200">
          <button
            onClick={() => updateQuantity(item.dish.id, item.quantity - 1)}
            className="flex h-8 w-8 items-center justify-center text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
            aria-label={`Уменьшить количество ${item.dish.name}`}
          >
            −
          </button>
          <span className="flex h-8 w-10 items-center justify-center text-sm font-medium text-gray-900">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQuantity(item.dish.id, item.quantity + 1)}
            className="flex h-8 w-8 items-center justify-center text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
            aria-label={`Увеличить количество ${item.dish.name}`}
          >
            +
          </button>
        </div>
        <button
          onClick={() => removeItem(item.dish.id)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
          aria-label={`Удалить ${item.dish.name} из корзины`}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
