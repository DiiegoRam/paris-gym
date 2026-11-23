import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';

export default function Asistencias() {
  const [folio, setFolio] = useState('');
  const [aviso, setAviso] = useState({ txt: '', ok: true });
  const [hoy, setHoy] = useState([]);

  const cargar = () => api.get('/asistencias/hoy').then(r => setHoy(r.data));
  useEffect(() => { cargar(); }, []);

  const registrar = async e => {
    e.preventDefault();
    try {
      const { data } = await api.post('/asistencias', { id_cliente: folio });
      setAviso({ txt: data.msg + (data.estado === 'POR_VENCER' ? ' (su membresía está por vencer)' : ''), ok: true });
      setFolio(''); cargar();
    } catch (err) { setAviso({ txt: mensajeError(err), ok: false }); }
  };

  return (
    <>
      <form className="card fila" onSubmit={registrar}>
        <input type="number" placeholder="Folio del cliente" value={folio} onChange={e => setFolio(e.target.value)} required autoFocus />
        <button>Registrar entrada</button>
      </form>
      {aviso.txt && <p className={aviso.ok ? 'aviso' : 'error'}>{aviso.txt}</p>}
      <div className="card">
        <h3>Entradas de hoy ({hoy.length})</h3>
        <table>
          <thead><tr><th>Hora</th><th>Folio</th><th>Cliente</th></tr></thead>
          <tbody>{hoy.map(a => (
            <tr key={a.id_asistencia}><td>{a.fecha_hora.slice(11, 16)}</td><td>{a.id_cliente}</td><td>{a.nombre}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
