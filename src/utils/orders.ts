import { supabase } from '../lib/supabase';

export interface OrderItemInput {
  id: number;
  name: string;
  designer: string;
  sizeMl?: number;
  quantity: number;
  unitPriceUsd: number;
}

export interface OrderInput {
  name: string;
  phone: string;
  address: string;
  items: OrderItemInput[];
  totalUsd: number;
}

// يحفظ الطلب في قاعدة البيانات ويعيد رقم الفاتورة التسلسلي
export const placeOrder = async (order: OrderInput): Promise<number> => {
  const { data, error } = await supabase.rpc('place_order', {
    p_customer_name: order.name,
    p_customer_phone: order.phone,
    p_customer_address: order.address,
    p_items: order.items,
    p_total_usd: order.totalUsd,
  });

  if (error) throw new Error(error.message);
  if (typeof data !== 'number' && typeof data !== 'string') {
    throw new Error('Unexpected response from place_order');
  }
  return Number(data);
};
