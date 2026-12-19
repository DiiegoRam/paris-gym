const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Valida los datos de un producto (alta y edición)
function leerProducto(b = {}) {
  const nombre = String(b.nombre || '').trim();
  const categoria = String(b.categoria || 'General').trim() || 'General';
  const precio = Number(b.precio);
  const stock = Number(b.stock ?? 0);
  const stock_minimo = Number(b.stock_minimo ?? 5);
  if (!nombre || nombre.length > 100) throw new Error('Escribe el nombre del producto (máximo 100 caracteres)');
  if (categoria.length > 50) throw new Error('La categoría es demasiado larga');
  if (!(precio >= 0) || precio > 99999) throw new Error('Precio no válido');
  if (!Number.isInteger(stock) || stock < 0) throw new Error('El stock debe ser un entero de 0 en adelante');
  if (!Number.isInteger(stock_minimo) || stock_minimo < 0) throw new Error('El stock mínimo debe ser un entero de 0 en adelante');
  return { nombre, categoria, precio: Math.round(precio * 100) / 100, stock, stock_minimo };
}

// GET /api/productos?buscar=&todos=1  -> recepción ve solo activos; el admin puede ver todos
router.get('/', auth('ADMIN', 'RECEPCION'), async (req, res) => {
  const verTodos = req.query.todos === '1' && req.user.rol === 'ADMIN';
  const buscar = `%${req.query.buscar || ''}%`;
  const [rows] = await db.query(
    `SELECT id_producto, nombre, categoria, precio, stock, stock_minimo, activo,
            (stock <= stock_minimo) AS bajo_stock
       FROM productos
      WHERE (nombre LIKE ? OR categoria LIKE ?) ${verTodos ? '' : 'AND activo = 1'}
      ORDER BY activo DESC, categoria, nombre`, [buscar, buscar]);
  res.json(rows.map(r => ({ ...r, precio: Number(r.precio), bajo_stock: !!r.bajo_stock })));
});

// POST /api/productos  { nombre, categoria, precio, stock, stock_minimo }
router.post('/', auth('ADMIN'), async (req, res) => {
  try {
    const p = leerProducto(req.body);
    const [r] = await db.query(
      'INSERT INTO productos (nombre, categoria, precio, stock, stock_minimo) VALUES (?, ?, ?, ?, ?)',
      [p.nombre, p.categoria, p.precio, p.stock, p.stock_minimo]);
    res.status(201).json({ msg: 'Producto registrado', id_producto: r.insertId });
  } catch (e) { res.status(400).json({ msg: e.message }); }
});

// PUT /api/productos/:id  (el stock se cambia con /entrada o al vender; aquí se puede corregir)
router.put('/:id', auth('ADMIN'), async (req, res) => {
  try {
    const p = leerProducto(req.body);
    const [r] = await db.query(
      'UPDATE productos SET nombre = ?, categoria = ?, precio = ?, stock = ?, stock_minimo = ? WHERE id_producto = ?',
      [p.nombre, p.categoria, p.precio, p.stock, p.stock_minimo, req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ msg: 'Producto no existe' });
    res.json({ msg: 'Producto actualizado' });
  } catch (e) { res.status(400).json({ msg: e.message }); }
});

// POST /api/productos/:id/entrada  { cantidad }  -> suma mercancía recibida
router.post('/:id/entrada', auth('ADMIN'), async (req, res) => {
  const cantidad = Number(req.body?.cantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 9999) {
    return res.status(400).json({ msg: 'La cantidad debe ser un entero de 1 a 9999' });
  }
  const [r] = await db.query('UPDATE productos SET stock = stock + ? WHERE id_producto = ?', [cantidad, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ msg: 'Producto no existe' });
  res.json({ msg: `Se agregaron ${cantidad} piezas al stock` });
});

// PATCH /api/productos/:id/activo  { activo: true|false }
// No se borra: las ventas anteriores lo siguen usando en su historial
router.patch('/:id/activo', auth('ADMIN'), async (req, res) => {
  const activo = req.body?.activo ? 1 : 0;
  const [r] = await db.query('UPDATE productos SET activo = ? WHERE id_producto = ?', [activo, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ msg: 'Producto no existe' });
  res.json({ msg: activo ? 'Producto activado' : 'Producto dado de baja' });
});

module.exports = router;
