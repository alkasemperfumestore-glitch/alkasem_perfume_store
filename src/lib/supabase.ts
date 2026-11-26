import { createClient } from '@supabase/supabase-js';

// عميل قاعدة البيانات المشترك للمتصفح، ويستخدم المفتاح العام فقط
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
