const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { estadoMembresia, fechaLocal } = require('../services/membresia.service');

const PERSONAL = ['ADMIN', 'RECEPCION'];

// GET /api/clientes?buscar=ana   -> lista con estado de membresía
router.get('/', auth(...PERSONAL, 'ENTRENADOR'), async (req, res) => {
  const buscar = `%${req.query.buscar || ''}%`;
  const [rows] = await db.query(
    `SELECT c.id_cliente, c.nombre, c.telefono, c.fecha_registro,
            (SELECT MAX(m.fecha_fin) FROM membresias m WHERE m.id_cliente = c.id_cliente) AS fecha_fin
       FROM clientes c
      WHERE c.activo = 1 AND (c.nombre LIKE ? OR c.id_cliente = ?)
      ORDER BY c.nombre`,
    [buscar, Number(req.query.buscar) || 0]
  );
  res.json(rows.map(r => ({ ...r, estado: estadoMembresia(r.fecha_fin) })));
});

// POST /api/clientes  { nombre, telefono, fecha_nacimiento }
router.post('/', auth(...PERSONAL), async (req, res) => {
  const { nombre, telefono, fecha_nacimiento } = req.body || {};
  if (!nombre || !telefono) return res.status(400).json({ msg: 'Nombre y teléfono son obligatorios' });
  const [r] = await db.query(
    'INSERT INTO clientes (nombre, telefono, fecha_nacimiento, fecha_registro) VALUES (?, ?, ?, ?)',
    [nombre, telefono, fecha_nacimiento || null, fechaLocal()]
  );
  res.status(201).json({ id_cliente: r.insertId, msg: 'Cliente registrado' });
});

// PUT /api/clientes/:id
router.put('/:id', auth(...PERSONAL), async (req, res) => {
  const { nombre, telefono, fecha_nacimiento } = req.body || {};
  await db.query(
    'UPDATE clientes SET nombre = ?, telefono = ?, fecha_nacimiento = ? WHERE id_cliente = ?',
    [nombre, telefono, fecha_nacimiento || null, req.params.id]
  );
  res.json({ msg: 'Cliente actualizado' });
});

// DELETE /api/clientes/:id  (baja lógica: no se borra, se marca inactivo)
router.delete('/:id', auth('ADMIN'), async (req, res) => {
  await db.query('UPDATE clientes SET activo = 0 WHERE id_cliente = ?', [req.params.id]);
  res.json({ msg: 'Cliente dado de baja' });
});

module.exports = router;
