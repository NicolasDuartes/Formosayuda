// Cliente oficial de Supabase v2 cargado como módulo ESM desde jsDelivr, sin bundler
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Usar SOLO la clave publishable, nunca la secret.
// Instancia única compartida por todas las páginas para consultas, RPCs y autenticación
export const supabase = createClient(
  'https://xqdgbvunubzhoyftuxjf.supabase.co',
  'sb_publishable_06R-Ay7_RAFiG71vVimhLQ_3-iyWQCq'
);
