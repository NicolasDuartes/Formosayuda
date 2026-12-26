import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Project Settings > API Keys. Usar SOLO la publishable, nunca la secret.
export const supabase = createClient(
  'https://TU-PROYECTO.supabase.co',
  'sb_publishable_TU_CLAVE'
);
