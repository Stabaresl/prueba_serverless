// ──────────────────────────────────────────────────────────────
// FUNCIÓN SERVERLESS: Consultar resultados en tiempo real
//
// TRIGGER:    HTTP GET /api/results
// EJECUTA EN: Vercel Edge Network
// ESCALA:     Cada request es una instancia independiente
// PATRÓN:     El dashboard hace polling cada 2s a este endpoint
// ──────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  // CORS — el dashboard en el proyector necesita acceder desde el browser
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  // Traer todos los votos desde Supabase
  const { data, error } = await supabase
    .from('votes')
    .select('option');

  if (error) {
    return res.status(500).json({ error: 'Error al leer votos' });
  }

  // Agregación en JavaScript — contar por opción
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  data.forEach(row => {
    if (counts[row.option] !== undefined) {
      counts[row.option]++;
    }
  });

  // Respuesta con todo lo que el dashboard necesita
  return res.status(200).json({
    total: data.length,
    counts,
    timestamp: new Date().toISOString(),
  });
}
