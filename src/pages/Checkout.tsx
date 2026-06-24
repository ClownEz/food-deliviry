import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { Order, PromoCode } from '../types';
import ProtectedRoute from '../components/ProtectedRoute';

// Fix Leaflet default marker icon issue
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const VITEBSK_CENTER: [number, number] = [55.1904, 30.2049];
const FREE_DELIVERY_KM = 3;
const PRICE_PER_KM = 3;
const MAX_DELIVERY_KM = 60;
const BONUS_PERCENT = 10;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dlat = (lat2 - lat1) * Math.PI / 180;
  const dlon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dlat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dlon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function LocationMarker({ onLocationChange }: { onLocationChange: (lat: number, lng: number) => void }) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      onLocationChange(lat, lng);
    },
  });

  return position ? <Marker position={position} /> : null;
}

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
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [promoCode, setPromoCode] = useState('');
  const [promoData, setPromoData] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');
  const [bonusUse, setBonusUse] = useState(0);
  const [promoApplied, setPromoApplied] = useState(false);

  const handleLocationChange = useCallback((lat: number, lng: number) => {
    setCoords({ lat, lng });
    const dist = haversineKm(VITEBSK_CENTER[0], VITEBSK_CENTER[1], lat, lng);
    setDistance(dist);
    const fee = Math.max(0, (dist - FREE_DELIVERY_KM)) * PRICE_PER_KM;
    setDeliveryFee(Math.round(fee * 100) / 100);
  }, []);

  const subtotal = totalPrice;
  const discountPercent = promoData?.discount_percent || 0;
  const discountAmount = Math.round(subtotal * discountPercent / 100 * 100) / 100;
  const maxBonusUse = Math.min(user?.bonus_balance || 0, subtotal - discountAmount);
  const actualBonusUse = Math.min(bonusUse, maxBonusUse);
  const total = subtotal - discountAmount - actualBonusUse + deliveryFee;
  const bonusEarned = promoApplied ? 0 : Math.round(subtotal * BONUS_PERCENT / 100 * 100) / 100;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoError('');
    try {
      const data = await api<PromoCode>('/orders/promo/validate', {
        method: 'POST',
        body: JSON.stringify({ code: promoCode.trim() }),
      });
      setPromoData(data);
      setPromoApplied(true);
      setBonusUse(0);
    } catch (err) {
      setPromoData(null);
      setPromoApplied(false);
      setPromoError(err instanceof Error ? err.message : 'Invalid promo code');
    }
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setPromoData(null);
    setPromoApplied(false);
    setPromoError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coords) {
      setError('Пожалуйста, укажите адрес доставки на карте');
      return;
    }
    if (distance > MAX_DELIVERY_KM) {
      setError(`Радиус доставки ограничен ${MAX_DELIVERY_KM} км. Расстояние: ${distance.toFixed(1)} км`);
      return;
    }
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
          latitude: coords.lat,
          longitude: coords.lng,
          promo_code: promoApplied ? promoCode.trim() : null,
          bonus_use: actualBonusUse,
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
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900">Оформление заказа</h1>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700 animate-slide-up" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        {/* Адрес доставки с картой */}
        <div className="card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Адрес доставки</h2>
          <p className="text-xs text-gray-500">Укажите на карте точку доставки (центр — г. Витебск)</p>
          <div className="h-[350px] w-full rounded-lg overflow-hidden border border-gray-200">
            <MapContainer center={VITEBSK_CENTER} zoom={12} className="h-full w-full" scrollWheelZoom={true}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={VITEBSK_CENTER} />
              <LocationMarker onLocationChange={handleLocationChange} />
            </MapContainer>
          </div>
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700">
              Адрес (улица, дом, квартира)
            </label>
            <input
              id="address"
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field mt-1"
              placeholder="г. Витебск, ул. Ленина, д. 1, кв. 1"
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
              placeholder="+375 (29) 123-45-67"
            />
          </div>
          {coords && (
            <div className="flex gap-4 text-xs text-gray-500">
              <span>Расстояние: <strong>{distance.toFixed(1)} км</strong></span>
              <span>
                Доставка: <strong>
                  {deliveryFee === 0 ? 'Бесплатно' : `${deliveryFee.toFixed(2)} Br`}
                </strong>
                {distance > FREE_DELIVERY_KM && ` (${(distance - FREE_DELIVERY_KM).toFixed(1)} км × ${PRICE_PER_KM} Br)`}
              </span>
              {distance > MAX_DELIVERY_KM && (
                <span className="text-red-600 font-medium">
                  Превышен радиус доставки ({MAX_DELIVERY_KM} км)!
                </span>
              )}
            </div>
          )}
        </div>

        {/* Промокод */}
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Промокод</h2>
          {!promoApplied ? (
            <div className="flex gap-3">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="input-field flex-1"
                placeholder="Введите промокод"
              />
              <button type="button" onClick={handleApplyPromo} className="btn-primary whitespace-nowrap">
                Применить
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg bg-green-50 p-3">
              <div>
                <p className="text-sm font-medium text-green-700">Промокод «{promoData?.code}» применён</p>
                <p className="text-xs text-green-600">Скидка {promoData?.discount_percent}%</p>
              </div>
              <button type="button" onClick={handleRemovePromo} className="text-sm text-red-600 hover:underline">
                Убрать
              </button>
            </div>
          )}
          {promoError && <p className="text-sm text-red-600">{promoError}</p>}
          {promoApplied && (
            <p className="text-xs text-amber-600">
              При использовании промокода бонусы не начисляются
            </p>
          )}
        </div>

        {/* Бонусы */}
        {!promoApplied && user && user.bonus_balance > 0 && (
          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Бонусы</h2>
            <p className="text-sm text-gray-600">
              Доступно бонусов: <strong>{user.bonus_balance} Br</strong>
            </p>
            <div>
              <label htmlFor="bonus" className="block text-sm font-medium text-gray-700">
                Использовать бонусы (макс. {maxBonusUse.toFixed(2)} Br)
              </label>
              <input
                id="bonus"
                type="range"
                min={0}
                max={maxBonusUse}
                step={0.5}
                value={bonusUse}
                onChange={(e) => setBonusUse(parseFloat(e.target.value))}
                className="mt-2 w-full accent-brand-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0 Br</span>
                <span>{bonusUse.toFixed(2)} Br</span>
                <span>{maxBonusUse.toFixed(2)} Br</span>
              </div>
            </div>
          </div>
        )}

        {/* Способ оплаты */}
        <div className="card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Способ оплаты</h2>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 flex-1">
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
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 flex-1">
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

        {/* Комментарий */}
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

        {/* Итого */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Детали заказа</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Товары ({items.reduce((s, i) => s + i.quantity, 0)} шт.)</span>
              <span>{subtotal.toFixed(2)} Br</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Скидка по промокоду ({discountPercent}%)</span>
                <span>-{discountAmount.toFixed(2)} Br</span>
              </div>
            )}
            {actualBonusUse > 0 && (
              <div className="flex justify-between text-purple-600">
                <span>Списано бонусов</span>
                <span>-{actualBonusUse.toFixed(2)} Br</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Доставка</span>
              <span>{deliveryFee === 0 ? 'Бесплатно' : `${deliveryFee.toFixed(2)} Br`}</span>
            </div>
            {bonusEarned > 0 && !promoApplied && (
              <div className="flex justify-between text-brand-600">
                <span>Будет начислено бонусов (10%)</span>
                <span>+{bonusEarned.toFixed(2)} Br</span>
              </div>
            )}
            <hr className="border-gray-200 my-2" />
            <div className="flex justify-between text-lg font-bold text-gray-900">
              <span>К оплате</span>
              <span>{total.toFixed(2)} Br</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-6 w-full text-base"
          >
            {submitting ? 'Оформляем...' : `Подтвердить заказ — ${total.toFixed(2)} Br`}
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
