const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { calcularIMC, clasificarIMC } = require('../services/nutricion.service');
const { estadoMembresia, fechaLocal } = require('../services/membresia.service');

const STAFF = ['ADMIN', 'ENTRENADOR'];

// Reúne todo el seguimiento de un cliente
async function obtenerSeguimiento(idCliente) {
  const [[cliente]] = await db.query(
    `SELECT c.id_cliente, c.nombre, c.telefono,
            (SELECT MAX(fecha_fin) FROM membresias WHERE id_cliente = c.id_cliente) AS fecha_fin
       FROM clientes c WHERE c.id_cliente = ? AND c.activo = 1`, [idCliente]);
  if (!cliente) return null;
  cliente.estado = estadoMembresia(cliente.fecha_fin);

  const [[rutina]] = await db.query(
    `SELECT r.nombre, r.ejercicios, ra.fecha_asignacion, e.nombre AS entrenador
       FROM rutinas_asignadas ra
       JOIN rutinas r ON r.id_rutina = ra.id_rutina
       LEFT JOIN entrenadores e ON e.id_entrenador = ra.id_entrenador
      WHERE ra.id_cliente = ? ORDER BY ra.id DESC LIMIT 1`, [idCliente]);

  const [[plan]] = await db.query(
    'SELECT descripcion, calorias_dia, fecha FROM planes_alimenticios WHERE id_cliente = ? ORDER BY id_plan DESC LIMIT 1', [idCliente]);

  const [mediciones] = await db.query(
    'SELECT id_medicion, peso_kg, estatura_m, imc, fecha FROM mediciones WHERE id_cliente = ? ORDER BY fecha, id_medicion', [idCliente]);

  return {
    cliente,
    rutina: rutina || null,
    plan: plan || null,
    mediciones: mediciones.map(m => ({ ...m, peso_kg: Number(m.peso_kg), imc: Number(m.imc), clasificacion: clasificarIMC(Number(m.imc)) })),
  };
}

// GET /api/seguimiento/mi-panel  -> el cliente ve su propia información
router.get('/mi-panel', auth('CLIENTE'), async (req, res) => {
  const [[c]] = await db.query('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [req.user.id]);
  if (!c) return res.status(404).json({ msg: 'Tu cuenta no está ligada a un cliente' });
  res.json(await obtenerSeguimiento(c.id_cliente));
});

// GET /api/seguimiento/cliente/:id  -> el entrenador consulta a un cliente
router.get('/cliente/:id', auth(...STAFF, 'RECEPCION'), async (req, res) => {
  const data = await obtenerSeguimiento(req.params.id);
  if (!data) return res.status(404).json({ msg: 'No existe un cliente con ese folio' });
  res.json(data);
});

// GET /api/seguimiento/rutinas  -> catálogo de rutinas
router.get('/rutinas', auth(...STAFF), async (req, res) => {
  const [rows] = await db.query('SELECT * FROM rutinas ORDER BY nombre');
  res.json(rows);
});

// POST /api/seguimiento/rutinas  { nombre, ejercicios }
router.post('/rutinas', auth(...STAFF), async (req, res) => {
  const { nombre, ejercicios } = req.body || {};
  if (!nombre || !ejercicios) return res.status(400).json({ msg: 'Escribe el nombre y los ejercicios' });
  const [r] = await db.query('INSERT INTO rutinas (nombre, ejercicios) VALUES (?, ?)', [nombre, ejercicios]);
  res.status(201).json({ id_rutina: r.insertId, msg: 'Rutina guardada en el catálogo' });
});

// POST /api/seguimiento/asignar-rutina  { id_cliente, id_rutina }
router.post('/asignar-rutina', auth(...STAFF), async (req, res) => {
  const { id_cliente, id_rutina } = req.body || {};
  if (!id_cliente || !id_rutina) return res.status(400).json({ msg: 'Elige el cliente y la rutina' });
  const [[e]] = await db.query('SELECT id_entrenador FROM entrenadores WHERE id_usuario = ?', [req.user.id]);
  await db.query('INSERT INTO rutinas_asignadas (id_cliente, id_rutina, id_entrenador, fecha_asignacion) VALUES (?, ?, ?, ?)',
    [id_cliente, id_rutina, e ? e.id_entrenador : null, fechaLocal()]);
  res.status(201).json({ msg: 'Rutina asignada' });
});

// POST /api/seguimiento/mediciones  { id_cliente, peso_kg, estatura_m }
router.post('/mediciones', auth(...STAFF), async (req, res) => {
  const { id_cliente } = req.body || {};
  const peso = Number(req.body?.peso_kg);
  let estatura = Number(req.body?.estatura_m);
  if (estatura > 3) estatura = estatura / 100; // si la escribieron en centímetros
  let imc;
  try { imc = calcularIMC(peso, estatura); } catch { return res.status(400).json({ msg: 'Peso o estatura inválidos' }); }
  await db.query('INSERT INTO mediciones (id_cliente, peso_kg, estatura_m, imc, fecha) VALUES (?, ?, ?, ?, ?)', [id_cliente, peso, estatura, imc, fechaLocal()]);
  res.status(201).json({ msg: `Medición registrada. IMC: ${imc} (${clasificarIMC(imc)})`, imc });
});

// POST /api/seguimiento/planes  { id_cliente, descripcion, calorias_dia }
router.post('/planes', auth(...STAFF), async (req, res) => {
  const { id_cliente, descripcion, calorias_dia } = req.body || {};
  if (!id_cliente || !descripcion) return res.status(400).json({ msg: 'Escribe el plan alimenticio' });
  await db.query('INSERT INTO planes_alimenticios (id_cliente, descripcion, calorias_dia, fecha) VALUES (?, ?, ?, ?)',
    [id_cliente, descripcion, calorias_dia || null, fechaLocal()]);
  res.status(201).json({ msg: 'Plan alimenticio asignado' });
});

module.exports = router;
