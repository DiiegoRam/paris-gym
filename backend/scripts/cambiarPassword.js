// Cambia la contraseña de cualquier usuario (admin, recepción, entrenador o cliente).
// En tu computadora:  npm run cambiar-password -- admin@parisgym.com NuevaContraseña
// En la nube:         npm run cambiar-password -- --nube admin@parisgym.com NuevaContraseña
const args = process.argv.slice(2);
const nube = args[0] === '--nube';
if (nube) args.shift();
require('dotenv').config({ path: nube ? '.env.nube' : '.env' });

const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

(async () => {
  const [correo, password] = args;
  if (!correo || !password) {
    console.log('Uso: npm run cambiar-password -- [--nube] correo nuevaContraseña');
    process.exit(1);
  }
  if (password.length < 6) {
    console.log('La contraseña debe tener al menos 6 caracteres');
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 10);
  const [r] = await db.query('UPDATE usuarios SET password_hash = ? WHERE correo = ?', [hash, correo]);
  if (r.affectedRows === 0) {
    console.log(`No existe un usuario con el correo ${correo}${nube ? ' en la nube' : ''}`);
    process.exit(1);
  }
  console.log(`Contraseña actualizada${nube ? ' en la nube' : ''} para:`, correo);
  process.exit(0);
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
