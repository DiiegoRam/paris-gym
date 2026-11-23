// Crea el primer usuario administrador.
// En tu computadora:  npm run crear-admin -- admin@parisgym.com MiContraseña123
// En la nube:         npm run crear-admin -- --nube admin@parisgym.com MiContraseña123
//                     (usa los datos del archivo .env.nube)
const args = process.argv.slice(2);
const nube = args[0] === '--nube';
if (nube) args.shift();
require('dotenv').config({ path: nube ? '.env.nube' : '.env' });

const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

(async () => {
  const [correo, password] = args;
  if (!correo || !password) {
    console.log('Uso: npm run crear-admin -- [--nube] correo contraseña');
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 10);
  await db.query("INSERT INTO usuarios (correo, password_hash, rol) VALUES (?, ?, 'ADMIN')", [correo, hash]);
  console.log(`Administrador creado${nube ? ' en la nube' : ''}:`, correo);
  process.exit(0);
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
