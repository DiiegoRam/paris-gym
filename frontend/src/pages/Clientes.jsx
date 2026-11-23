import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';

const vacio = { nombre: '', telefono: '', fecha_nacimiento: '' };
const ETIQUETA = { VIGENTE: 'Vigente', POR_VENCER: 'Por vencer', VENCIDA: 'Vencida', SIN_MEMBRESIA: 'Sin membresía' };

export default function Clientes() {
  const [lista, setLista] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [form, setForm] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState('');
  const puedeEditar = ['ADMIN', 'RECEPCION'].includes(localStorage.getItem('rol'));

  const cargar = () => api.get('/clientes', { params: { buscar } }).then(r => setLista(r.data));
  useEffect(() => { cargar(); }, []);

  const guardar = async e => {
    e.preventDefault();
    try {
      if (editando) await api.put(`/clientes/${editando}`, form);
      else await api.post('/clientes', form);
      setAviso(editando ? 'Cliente actualizado' : 'Cliente registrado');
      setForm(vacio); setEditando(null); cargar();
    } catch (err) { setAviso(mensajeError(err)); }
  };

  const editar = c => {
    setEditando(c.id_cliente);
    setForm({ nombre: c.nombre, telefono: c.telefono || '', fecha_nacimiento: '' });
  };

  return (
    <>
      {puedeEditar && (
        <form className="card fila" onSubmit={guardar}>
          <input placeholder="Nombre completo" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
          <input placeholder="Teléfono" value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} required />
          <label className="campo">Fecha de nacimiento (opcional)<input type="date" value={form.fecha_nacimiento} onChange={e => setForm({ ...form, fecha_nacimiento: e.target.value })} /></label>
          <button>{editando ? 'Guardar cambios' : '+ Registrar'}</button>
          {editando && <button type="button" className="sec" onClick={() => { setEditando(null); setForm(vacio); }}>Cancelar</button>}
        </form>
      )}
      {aviso && <p className="aviso">{aviso}</p>}
      <div className="card">
        <div className="fila">
          <input placeholder="Buscar por nombre o folio…" value={buscar} onChange={e => setBuscar(e.target.value)} onKeyDown={e => e.key === 'Enter' && cargar()} />
          <button className="sec" onClick={cargar}>Buscar</button>
        </div>
        <table>
          <thead><tr><th>Folio</th><th>Nombre</th><th>Teléfono</th><th>Vence</th><th>Estado</th>{puedeEditar && <th></th>}</tr></thead>
          <tbody>{lista.map(c => (
            <tr key={c.id_cliente}>
              <td>{c.id_cliente}</td><td>{c.nombre}</td><td>{c.telefono}</td><td>{c.fecha_fin || '—'}</td>
              <td><span className={'badge ' + c.estado}>{ETIQUETA[c.estado]}</span></td>
              {puedeEditar && <td><button className="sec" onClick={() => editar(c)}>Editar</button></td>}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
