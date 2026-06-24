export interface Category {
  id: number;
  name: string;
}

export interface Dish {
  id: number;
  name: string;
  description: string;
  price: number;
  weight: string;
  image: string;
  category_id: number;
  tags: string[];
  spicy?: boolean;
  vegetarian?: boolean;
  category?: Category;
}

export interface CartItem {
  id: number;
  dish_id: number;
  quantity: number;
  dish: Dish;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: number;
  bonus_balance: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface OrderItem {
  id: number;
  dish_id: number;
  quantity: number;
  price: number;
  dish: Dish;
}

export interface Order {
  id: number;
  user_id: number;
  status: string;
  total: number;
  delivery_address: string;
  delivery_fee: number;
  distance_km: number;
  bonus_earned: number;
  bonus_used: number;
  promo_discount: number;
  phone: string;
  payment_method: string;
  comment?: string;
  created_at: string;
  items: OrderItem[];
}

export interface CartAddRequest {
  dish_id: number;
  quantity?: number;
}

export interface CartUpdateRequest {
  quantity: number;
}

export interface OrderCreateRequest {
  delivery_address: string;
  phone: string;
  payment_method: string;
  comment?: string | null;
  latitude: number;
  longitude: number;
  promo_code?: string | null;
  bonus_use?: number;
}

export interface PromoCode {
  id: number;
  code: string;
  discount_percent: number;
  is_active: boolean;
  max_uses: number;
  current_uses: number;
  created_at: string;
}
