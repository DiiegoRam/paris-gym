const jwt = require('jsonwebtoken');

// Uso: auth()                -> cualquier usuario con sesión
//      auth('ADMIN','RECEPCION') -> solo esos roles
const auth = (...roles) => (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'Inicia sesión' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    if (roles.length && !roles.includes(req.user.rol)) {
      return res.status(403).json({ msg: 'No tienes permiso' });
    }
    next();
  } catch {
    res.status(401).json({ msg: 'Sesión expirada, vuelve a entrar' });
  }
};

module.exports = auth;
