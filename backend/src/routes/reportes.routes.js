const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const { fechaLocal } = require('../services/membresia.service');

router.use(auth('ADMIN'));

// Rango de fechas: por defecto, los últimos 30 días
function rango(q) {
  const hasta = q.hasta || fechaLocal();
  const d = new Date(hasta + 'T00:00:00'); d.setDate(d.getDate() - 29);
  return [q.desde || fechaLocal(d), hasta];
}

// GET /api/reportes/resumen
router.get('/resumen', async (req, res) => {
  const [[a]] = await db.query('SELECT COUNT(*) AS n FROM clientes WHERE activo = 1');
  const [[b]] = await db.query(
    `SELECT COUNT(*) AS n FROM (SELECT id_cliente, MAX(fecha_fin) f FROM membresias GROUP BY id_cliente) x WHERE x.f >= CURDATE()`);
  const [[c]] = await db.query(
    `SELECT COALESCE(SUM(monto), 0) AS total FROM pagos
      WHERE YEAR(fecha_pago) = YEAR(CURDATE()) AND MONTH(fecha_pago) = MONTH(CURDATE())`);
  const [[d]] = await db.query(
    `SELECT COUNT(*) AS n FROM asistencias WHERE YEAR(fecha_hora) = YEAR(CURDATE()) AND MONTH(fecha_hora) = MONTH(CURDATE())`);
  const [[e]] = await db.query(
    `SELECT COALESCE(SUM(total), 0) AS total FROM ventas
      WHERE YEAR(fecha) = YEAR(CURDATE()) AND MONTH(fecha) = MONTH(CURDATE())`);
  const [[f]] = await db.query('SELECT COUNT(*) AS n FROM productos WHERE activo = 1 AND stock <= stock_minimo');
  res.json({ clientes_activos: a.n, membresias_vigentes: b.n, ingresos_mes: Number(c.total), asistencias_mes: d.n,
             ventas_mes: Number(e.total), productos_bajo_stock: f.n });
});

// GET /api/reportes/ingresos?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
router.get('/ingresos', async (req, res) => {
  const [desde, hasta] = rango(req.query);
  const [porDia] = await db.query(
    `SELECT DATE(fecha_pago) AS fecha, SUM(monto) AS total, COUNT(*) AS pagos
       FROM pagos WHERE DATE(fecha_pago) BETWEEN ? AND ?
      GROUP BY DATE(fecha_pago) ORDER BY fecha`, [desde, hasta]);
  const [porMetodo] = await db.query(
    `SELECT metodo, SUM(monto) AS total, COUNT(*) AS pagos
       FROM pagos WHERE DATE(fecha_pago) BETWEEN ? AND ? GROUP BY metodo`, [desde, hasta]);
  const [porTipo] = await db.query(
    `SELECT t.nombre, COUNT(*) AS pagos, SUM(p.monto) AS total
       FROM pagos p JOIN membresias m ON m.id_membresia = p.id_membresia
       JOIN tipos_membresia t ON t.id_tipo = m.id_tipo
      WHERE DATE(p.fecha_pago) BETWEEN ? AND ? GROUP BY t.nombre ORDER BY total DESC`, [desde, hasta]);
  const num = r => r.map(x => ({ ...x, total: Number(x.total) }));
  res.json({ desde, hasta, porDia: num(porDia), porMetodo: num(porMetodo), porTipo: num(porTipo),
             total: porDia.reduce((s, x) => s + Number(x.total), 0) });
});

// GET /api/reportes/ventas?desde=&hasta=  -> venta de productos
router.get('/ventas', async (req, res) => {
  const [desde, hasta] = rango(req.query);
  const [porDia] = await db.query(
    `SELECT DATE(fecha) AS fecha, SUM(total) AS total, COUNT(*) AS ventas
       FROM ventas WHERE DATE(fecha) BETWEEN ? AND ? GROUP BY DATE(fecha) ORDER BY fecha`, [desde, hasta]);
  const [porProducto] = await db.query(
    `SELECT p.nombre, SUM(d.cantidad) AS piezas, SUM(d.cantidad * d.precio_unitario) AS total
       FROM detalle_venta d JOIN ventas v ON v.id_venta = d.id_venta
       JOIN productos p ON p.id_producto = d.id_producto
      WHERE DATE(v.fecha) BETWEEN ? AND ? GROUP BY p.id_producto, p.nombre ORDER BY total DESC`, [desde, hasta]);
  const [porMetodo] = await db.query(
    `SELECT metodo, SUM(total) AS total, COUNT(*) AS ventas
       FROM ventas WHERE DATE(fecha) BETWEEN ? AND ? GROUP BY metodo`, [desde, hasta]);
  const num = r => r.map(x => ({ ...x, total: Number(x.total), piezas: x.piezas === undefined ? undefined : Number(x.piezas) }));
  res.json({ desde, hasta, porDia: num(porDia), porProducto: num(porProducto), porMetodo: num(porMetodo),
             total: porDia.reduce((s, x) => s + Number(x.total), 0) });
});

// GET /api/reportes/asistencias?desde=&hasta=
router.get('/asistencias', async (req, res) => {
  const [desde, hasta] = rango(req.query);
  const [porDia] = await db.query(
    `SELECT DATE(fecha_hora) AS fecha, COUNT(*) AS total
       FROM asistencias WHERE DATE(fecha_hora) BETWEEN ? AND ?
      GROUP BY DATE(fecha_hora) ORDER BY fecha`, [desde, hasta]);
  const [porHora] = await db.query(
    `SELECT HOUR(fecha_hora) AS hora, COUNT(*) AS total
       FROM asistencias WHERE DATE(fecha_hora) BETWEEN ? AND ?
      GROUP BY HOUR(fecha_hora) ORDER BY hora`, [desde, hasta]);
  res.json({ desde, hasta, porDia, porHora, total: porDia.reduce((s, x) => s + x.total, 0) });
});

module.exports = router;
