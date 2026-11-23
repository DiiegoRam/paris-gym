const router = require('express').Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

const ROLES = ['ADMIN', 'ENTRENADOR', 'CLIENTE'];

// GET /api/mensajes/contactos
//  - el cliente ve a los entrenadores
//  - el entrenador y el admin ven a los clientes que tienen cuenta
router.get('/contactos', auth(...ROLES), async (req, res) => {
  let rows;
  if (req.user.rol === 'CLIENTE') {
    [rows] = await db.query(
      `SELECT u.id_usuario, e.nombre, 'Entrenador' AS detalle
         FROM usuarios u JOIN entrenadores e ON e.id_usuario = u.id_usuario
        WHERE u.activo = 1 ORDER BY e.nombre`);
  } else {
    [rows] = await db.query(
      `SELECT u.id_usuario, c.nombre, CONCAT('Folio ', c.id_cliente) AS detalle
         FROM usuarios u JOIN clientes c ON c.id_usuario = u.id_usuario
        WHERE u.activo = 1 AND c.activo = 1 ORDER BY c.nombre`);
  }
  res.json(rows);
});

// GET /api/mensajes/:idOtro  -> conversación entre el usuario actual y otro
router.get('/:idOtro', auth(...ROLES), async (req, res) => {
  const yo = req.user.id, otro = Number(req.params.idOtro);
  const [rows] = await db.query(
    `SELECT id_mensaje, id_emisor, contenido, fecha FROM mensajes
      WHERE (id_emisor = ? AND id_receptor = ?) OR (id_emisor = ? AND id_receptor = ?)
      ORDER BY fecha, id_mensaje`, [yo, otro, otro, yo]);
  res.json(rows.map(m => ({ ...m, mio: m.id_emisor === yo })));
});

// POST /api/mensajes  { id_receptor, contenido }
router.post('/', auth(...ROLES), async (req, res) => {
  const { id_receptor, contenido } = req.body || {};
  if (!id_receptor || !contenido?.trim()) return res.status(400).json({ msg: 'Escribe un mensaje' });
  await db.query('INSERT INTO mensajes (id_emisor, id_receptor, contenido) VALUES (?, ?, ?)', [req.user.id, id_receptor, contenido.trim()]);
  res.status(201).json({ msg: 'Mensaje enviado' });
});

module.exports = router;
