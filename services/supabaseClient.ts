import { createClient } from '@supabase/supabase-js';

// In a real production app, use import.meta.env.VITE_SUPABASE_URL
const supabaseUrl = 'https://amtpckgwovyrdjzzload.supabase.co';
const supabaseKey = 'sb_publishable_HmVnLOxaIZDmQNY1_LYO6A_yFeJlMks';

export const supabase = createClient(supabaseUrl, supabaseKey);