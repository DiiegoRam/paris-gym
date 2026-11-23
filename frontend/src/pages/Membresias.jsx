import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';

export default function Membresias() {
  const [tipos, setTipos] = useState([]);
  const [form, setForm] = useState({ id_cliente: '', id_tipo: '', metodo: 'EFECTIVO' });
  const [aviso, setAviso] = useState('');

  useEffect(() => { api.get('/membresias/tipos').then(r => setTipos(r.data)); }, []);

  const renovar = async e => {
    e.preventDefault();
    try {
      const { data } = await api.post('/membresias/renovar', form);
      setAviso(`${data.msg}. Vigente del ${data.fecha_inicio} al ${data.fecha_fin}. Cobrado: $${data.monto}`);
      setForm({ ...form, id_cliente: '' });
    } catch (err) { setAviso(mensajeError(err)); }
  };

  return (
    <>
      <form className="card fila" onSubmit={renovar}>
        <input type="number" placeholder="Folio del cliente" value={form.id_cliente} onChange={e => setForm({ ...form, id_cliente: e.target.value })} required />
        <select value={form.id_tipo} onChange={e => setForm({ ...form, id_tipo: e.target.value })} required>
          <option value="">Tipo de membresía</option>
          {tipos.map(t => <option key={t.id_tipo} value={t.id_tipo}>{t.nombre} — ${t.precio}</option>)}
        </select>
        <select value={form.metodo} onChange={e => setForm({ ...form, metodo: e.target.value })}>
          <option value="EFECTIVO">Efectivo</option>
          <option value="TRANSFERENCIA">Transferencia</option>
          <option value="TARJETA">Tarjeta</option>
        </select>
        <button>Registrar pago</button>
      </form>
      {aviso && <p className="aviso">{aviso}</p>}
    </>
  );
}
