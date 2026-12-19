const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { METODOS, normalizarItems, calcularTotal } = require('../services/venta.service');

// POST /api/ventas  { items: [{ id_producto, cantidad }], metodo, id_cliente? }
// Descuenta el stock y guarda la venta en una sola transacción.
// El precio SIEMPRE se toma de la base de datos, nunca del navegador.
router.post('/', auth('ADMIN', 'RECEPCION'), async (req, res) => {
  const { items, metodo = 'EFECTIVO', id_cliente } = req.body || {};
  let lineas;
  try {
    if (!METODOS.includes(metodo)) throw new Error('Método de pago no válido');
    lineas = normalizarItems(items);
  } catch (e) { return res.status(400).json({ msg: e.message }); }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    if (id_cliente) {
      const [[c]] = await conn.query('SELECT id_cliente FROM clientes WHERE id_cliente = ? AND activo = 1', [id_cliente]);
      if (!c) throw new Error('El folio del cliente no existe');
    }

    for (const l of lineas) {
      // FOR UPDATE: bloquea la fila para que dos ventas al mismo tiempo no vendan el mismo stock
      const [[p]] = await conn.query(
        'SELECT nombre, precio, stock, activo FROM productos WHERE id_producto = ? FOR UPDATE', [l.id_producto]);
      if (!p || !p.activo) throw new Error('Un producto del carrito ya no está disponible');
      if (p.stock < l.cantidad) throw new Error(`Stock insuficiente de "${p.nombre}" (quedan ${p.stock})`);
      l.precio_unitario = Number(p.precio);
    }
    const total = calcularTotal(lineas);

    const [v] = await conn.query(
      'INSERT INTO ventas (id_usuario, id_cliente, total, metodo) VALUES (?, ?, ?, ?)',
      [req.user.id, id_cliente || null, total, metodo]);
    for (const l of lineas) {
      await conn.query(
        'INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [v.insertId, l.id_producto, l.cantidad, l.precio_unitario]);
      await conn.query('UPDATE productos SET stock = stock - ? WHERE id_producto = ?', [l.cantidad, l.id_producto]);
    }
    await conn.commit();
    res.status(201).json({ msg: 'Venta registrada', id_venta: v.insertId, total });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ msg: e.message });
  } finally {
    conn.release();
  }
});

// GET /api/ventas/hoy  -> ventas del día (recepción y admin)
router.get('/hoy', auth('ADMIN', 'RECEPCION'), async (req, res) => {
  const [rows] = await db.query(
    `SELECT v.id_venta, v.fecha, v.total, v.metodo, c.nombre AS cliente,
            GROUP_CONCAT(CONCAT(d.cantidad, ' × ', p.nombre) SEPARATOR ', ') AS detalle
       FROM ventas v
       JOIN detalle_venta d ON d.id_venta = v.id_venta
       JOIN productos p ON p.id_producto = d.id_producto
       LEFT JOIN clientes c ON c.id_cliente = v.id_cliente
      WHERE DATE(v.fecha) = CURDATE()
      GROUP BY v.id_venta, v.fecha, v.total, v.metodo, c.nombre
      ORDER BY v.fecha DESC`);
  const total = rows.reduce((s, r) => s + Number(r.total), 0);
  res.json({ total, ventas: rows.map(r => ({ ...r, total: Number(r.total) })) });
});

module.exports = router;
