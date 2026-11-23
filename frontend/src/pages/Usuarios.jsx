import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';

const vacio = { rol: 'RECEPCION', correo: '', password: '', nombre: '', id_cliente: '', especialidad: '' };
const NOMBRE_ROL = { ADMIN: 'Administrador', RECEPCION: 'Recepción', ENTRENADOR: 'Entrenador', CLIENTE: 'Cliente' };

// El administrador crea las cuentas de acceso del personal y de los clientes
export default function Usuarios() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(vacio);
  const [aviso, setAviso] = useState({ txt: '', ok: true });
  const set = campo => e => setForm({ ...form, [campo]: e.target.value });

  const cargar = () => api.get('/usuarios').then(r => setLista(r.data));
  useEffect(() => { cargar(); }, []);

  const crear = async e => {
    e.preventDefault();
    try { const r = await api.post('/usuarios', form); setAviso({ txt: r.data.msg, ok: true }); setForm({ ...vacio, rol: form.rol }); cargar(); }
    catch (err) { setAviso({ txt: mensajeError(err), ok: false }); }
  };
  const cambiarActivo = async u => {
    try { await api.put(`/usuarios/${u.id_usuario}/activo`, { activo: !u.activo }); cargar(); }
    catch (err) { setAviso({ txt: mensajeError(err), ok: false }); }
  };

  return (
    <>
      <form className="card fila" onSubmit={crear}>
        <select value={form.rol} onChange={set('rol')}>
          <option value="RECEPCION">Recepción</option>
          <option value="ENTRENADOR">Entrenador</option>
          <option value="CLIENTE">Cliente</option>
          <option value="ADMIN">Administrador</option>
        </select>
        {form.rol === 'CLIENTE' && <input type="number" placeholder="Folio del cliente" value={form.id_cliente} onChange={set('id_cliente')} required />}
        {form.rol === 'ENTRENADOR' && <>
          <input placeholder="Nombre del entrenador" value={form.nombre} onChange={set('nombre')} required />
          <input placeholder="Especialidad (opcional)" value={form.especialidad} onChange={set('especialidad')} />
        </>}
        <input type="email" placeholder="Correo" value={form.correo} onChange={set('correo')} required />
        <input type="text" placeholder="Contraseña (mín. 6)" value={form.password} onChange={set('password')} required />
        <button>Crear cuenta</button>
      </form>
      {form.rol === 'CLIENTE' && <p className="nota">Primero registra al cliente en "Clientes" y usa aquí su folio.</p>}
      {aviso.txt && <p className={aviso.ok ? 'aviso' : 'error'}>{aviso.txt}</p>}

      <div className="card">
        <table>
          <thead><tr><th>Correo</th><th>Nombre</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
          <tbody>{lista.map(u => (
            <tr key={u.id_usuario}>
              <td>{u.correo}</td>
              <td>{u.nombre || '—'}{u.id_cliente ? ` (folio ${u.id_cliente})` : ''}</td>
              <td>{NOMBRE_ROL[u.rol]}</td>
              <td><span className={'badge ' + (u.activo ? 'VIGENTE' : 'VENCIDA')}>{u.activo ? 'Activa' : 'Inactiva'}</span></td>
              <td><button className="sec" onClick={() => cambiarActivo(u)}>{u.activo ? 'Desactivar' : 'Activar'}</button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
