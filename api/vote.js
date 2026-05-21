// ──────────────────────────────────────────────────────────────
// FUNCIÓN SERVERLESS: Registrar un voto
//
// TRIGGER:    HTTP POST /api/vote
// EJECUTA EN: Vercel Edge Network (servidor más cercano al usuario)
// ESCALA:     0 → N instancias automáticamente según demanda
// DURA:       ~50-200ms por ejecución, luego desaparece
// COSTO:      ~$0.0000002 por invocación (gratis en free tier)
// ──────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js';

// Supabase actúa como BaaS (Backend as a Service)
// La función no guarda estado — todo va a la base de datos
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  // CORS — permite peticiones desde cualquier origen (celulares del público)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Preflight request del navegador
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Solo aceptamos POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { option } = req.body;

  // Validación — la función rechaza datos inválidos
  if (!option || !['A', 'B', 'C', 'D'].includes(option)) {
    return res.status(400).json({ error: 'Opción inválida. Usa A, B, C o D.' });
  }

  // Guardar en Supabase (sin gestionar servidores de base de datos)
  const { error } = await supabase
    .from('votes')
    .insert({ option, created_at: new Date().toISOString() });

  if (error) {
    console.error('Supabase error:', error.message);
    return res.status(500).json({ error: 'Error al guardar el voto' });
  }

  // La función devuelve resultado y TERMINA — no queda ningún servidor idle
  return res.status(200).json({
    success: true,
    option,
    message: `Voto "${option}" registrado correctamente`,
  });
}
