const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { calcularFechaFin, fechaLocal } = require('../services/membresia.service');

// GET /api/membresias/tipos  -> catálogo
router.get('/tipos', auth(), async (req, res) => {
  const [rows] = await db.query('SELECT * FROM tipos_membresia ORDER BY duracion_dias');
  res.json(rows);
});

// POST /api/membresias/renovar  { id_cliente, id_tipo, metodo }
// Crea la membresía y su pago en una sola transacción
router.post('/renovar', auth('ADMIN', 'RECEPCION'), async (req, res) => {
  const { id_cliente, id_tipo, metodo } = req.body || {};
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[tipo]] = await conn.query('SELECT * FROM tipos_membresia WHERE id_tipo = ?', [id_tipo]);
    if (!tipo) throw new Error('Tipo de membresía no existe');

    // Si aún tiene días vigentes, la nueva empieza al terminar la actual
    const [[ult]] = await conn.query('SELECT MAX(fecha_fin) AS fin FROM membresias WHERE id_cliente = ?', [id_cliente]);
    const hoy = fechaLocal();
    const inicio = ult.fin && ult.fin > hoy ? ult.fin : hoy;
    const fin = calcularFechaFin(inicio, tipo.duracion_dias);

    const [m] = await conn.query(
      'INSERT INTO membresias (id_cliente, id_tipo, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?)',
      [id_cliente, id_tipo, inicio, fin]
    );
    await conn.query('INSERT INTO pagos (id_membresia, monto, metodo) VALUES (?, ?, ?)',
      [m.insertId, tipo.precio, metodo || 'EFECTIVO']);
    await conn.commit();
    res.status(201).json({ msg: 'Membresía renovada', fecha_inicio: inicio, fecha_fin: fin, monto: tipo.precio });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ msg: e.message });
  } finally {
    conn.release();
  }
});

// GET /api/membresias/por-vencer  -> vencen en los próximos 7 días
router.get('/por-vencer', auth('ADMIN', 'RECEPCION'), async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.id_cliente, c.nombre, c.telefono, MAX(m.fecha_fin) AS fecha_fin
       FROM clientes c JOIN membresias m ON m.id_cliente = c.id_cliente
      WHERE c.activo = 1
      GROUP BY c.id_cliente
     HAVING fecha_fin BETWEEN CURDATE() AND CURDATE() + INTERVAL 7 DAY
      ORDER BY fecha_fin`
  );
  res.json(rows);
});

module.exports = router;
