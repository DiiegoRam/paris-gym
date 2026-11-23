const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { estadoMembresia } = require('../services/membresia.service');

// POST /api/asistencias  { id_cliente }
router.post('/', auth('ADMIN', 'RECEPCION'), async (req, res) => {
  const { id_cliente } = req.body || {};
  const [[c]] = await db.query(
    `SELECT c.nombre, (SELECT MAX(fecha_fin) FROM membresias WHERE id_cliente = c.id_cliente) AS fecha_fin
       FROM clientes c WHERE c.id_cliente = ? AND c.activo = 1`, [id_cliente]);
  if (!c) return res.status(404).json({ msg: 'No existe un cliente con ese folio' });

  const estado = estadoMembresia(c.fecha_fin);
  if (estado === 'VENCIDA' || estado === 'SIN_MEMBRESIA') {
    return res.status(409).json({ msg: `${c.nombre} no tiene membresía vigente. Ofrécele renovar.` });
  }
  await db.query('INSERT INTO asistencias (id_cliente) VALUES (?)', [id_cliente]);
  res.status(201).json({ msg: `Asistencia registrada: ${c.nombre}`, estado });
});

// GET /api/asistencias/hoy
router.get('/hoy', auth('ADMIN', 'RECEPCION'), async (req, res) => {
  const [rows] = await db.query(
    `SELECT a.id_asistencia, a.fecha_hora, c.id_cliente, c.nombre
       FROM asistencias a JOIN clientes c ON c.id_cliente = a.id_cliente
      WHERE DATE(a.fecha_hora) = CURDATE() ORDER BY a.fecha_hora DESC`);
  res.json(rows);
});

module.exports = router;
