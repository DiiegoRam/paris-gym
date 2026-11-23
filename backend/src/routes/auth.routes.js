const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// POST /api/auth/login  { correo, password }
router.post('/login', async (req, res) => {
  const { correo, password } = req.body || {};
  if (!correo || !password) return res.status(400).json({ msg: 'Faltan datos' });

  const [rows] = await db.query('SELECT * FROM usuarios WHERE correo = ? AND activo = 1', [correo]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ msg: 'Correo o contraseña incorrectos' });
  }
  const token = jwt.sign({ id: user.id_usuario, rol: user.rol }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, rol: user.rol, correo: user.correo });
});

module.exports = router;
