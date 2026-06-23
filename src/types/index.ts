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
}
