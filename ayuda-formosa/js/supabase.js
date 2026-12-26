import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Usar SOLO la clave publishable, nunca la secret.
export const supabase = createClient(
  'https://xqdgbvunubzhoyftuxjf.supabase.co',
  'sb_publishable_06R-Ay7_RAFiG71vVimhLQ_3-iyWQCq'
);
