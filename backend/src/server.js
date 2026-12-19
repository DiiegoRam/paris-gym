require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: (process.env.FRONTEND_URL || 'http://localhost:5173').split(',') }));
app.use(express.json());

app.get('/api', (req, res) => res.json({ msg: 'API de Paris Gym funcionando' }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/clientes', require('./routes/clientes.routes'));
app.use('/api/membresias', require('./routes/membresias.routes'));
app.use('/api/asistencias', require('./routes/asistencias.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));
app.use('/api/seguimiento', require('./routes/seguimiento.routes'));
app.use('/api/mensajes', require('./routes/mensajes.routes'));
app.use('/api/productos', require('./routes/productos.routes'));
app.use('/api/ventas', require('./routes/ventas.routes'));
app.use('/api/reportes', require('./routes/reportes.routes'));

// Manejo de errores inesperados (por ejemplo, MySQL apagado)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ msg: 'Error en el servidor' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Servidor listo en http://localhost:${PORT}/api`));
