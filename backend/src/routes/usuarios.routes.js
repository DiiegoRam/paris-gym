const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const auth = require('../middleware/auth');

// Todo este módulo es solo para el administrador
router.use(auth('ADMIN'));

// GET /api/usuarios  -> lista de cuentas con el nombre de la persona
router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT u.id_usuario, u.correo, u.rol, u.activo,
            COALESCE(c.nombre, e.nombre) AS nombre, c.id_cliente
       FROM usuarios u
       LEFT JOIN clientes c     ON c.id_usuario = u.id_usuario
       LEFT JOIN entrenadores e ON e.id_usuario = u.id_usuario
      ORDER BY u.rol, nombre`
  );
  res.json(rows);
});

// POST /api/usuarios  { correo, password, rol, nombre, id_cliente, especialidad }
//  - CLIENTE: se liga a un cliente ya registrado (id_cliente = folio)
//  - ENTRENADOR: se crea también su perfil de entrenador
router.post('/', async (req, res) => {
  const { correo, password, rol, nombre, id_cliente, especialidad } = req.body || {};
  if (!correo || !password || !rol) return res.status(400).json({ msg: 'Correo, contraseña y rol son obligatorios' });
  if (password.length < 6) return res.status(400).json({ msg: 'La contraseña debe tener al menos 6 caracteres' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    if (rol === 'CLIENTE') {
      const [[c]] = await conn.query('SELECT id_usuario FROM clientes WHERE id_cliente = ? AND activo = 1', [id_cliente]);
      if (!c) throw new Error('No existe un cliente con ese folio');
      if (c.id_usuario) throw new Error('Ese cliente ya tiene una cuenta');
    }
    const hash = await bcrypt.hash(password, 10);
    const [u] = await conn.query('INSERT INTO usuarios (correo, password_hash, rol) VALUES (?, ?, ?)', [correo, hash, rol]);

    if (rol === 'CLIENTE') {
      await conn.query('UPDATE clientes SET id_usuario = ? WHERE id_cliente = ?', [u.insertId, id_cliente]);
    } else if (rol === 'ENTRENADOR') {
      if (!nombre) throw new Error('Escribe el nombre del entrenador');
      await conn.query('INSERT INTO entrenadores (id_usuario, nombre, especialidad) VALUES (?, ?, ?)', [u.insertId, nombre, especialidad || null]);
    }
    await conn.commit();
    res.status(201).json({ msg: 'Cuenta creada' });
  } catch (e) {
    await conn.rollback();
    const msg = e.code === 'ER_DUP_ENTRY' ? 'Ese correo ya está registrado' : e.message;
    res.status(400).json({ msg });
  } finally {
    conn.release();
  }
});

// PUT /api/usuarios/:id/activo  { activo: true|false }  -> activar o desactivar la cuenta
router.put('/:id/activo', async (req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ msg: 'No puedes desactivar tu propia cuenta' });
  await db.query('UPDATE usuarios SET activo = ? WHERE id_usuario = ?', [req.body?.activo ? 1 : 0, req.params.id]);
  res.json({ msg: 'Cuenta actualizada' });
});

module.exports = router;
