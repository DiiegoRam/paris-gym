import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import MiPanel from './MiPanel.jsx';
import Icono from '../components/Icono.jsx';

export default function Inicio() {
  const rol = localStorage.getItem('rol');
  const [porVencer, setPorVencer] = useState([]);
  const [hoy, setHoy] = useState([]);

  useEffect(() => {
    if (rol === 'ADMIN' || rol === 'RECEPCION') {
      api.get('/membresias/por-vencer').then(r => setPorVencer(r.data));
      api.get('/asistencias/hoy').then(r => setHoy(r.data));
    }
  }, [rol]);

  if (rol === 'CLIENTE') return <MiPanel />;
  if (rol === 'ENTRENADOR') {
    return (
      <>
        <div className="kpis">
          <Link to="/seguimiento" className="card enlace"><span className="enlace-icono"><Icono nombre="seguimiento" /></span><b>Rutinas y nutrición</b><small>Asigna rutinas, registra mediciones y planes alimenticios</small></Link>
          <Link to="/mensajes" className="card enlace"><span className="enlace-icono"><Icono nombre="mensajes" /></span><b>Mensajes</b><small>Responde las dudas de tus clientes</small></Link>
          <Link to="/clientes" className="card enlace"><span className="enlace-icono"><Icono nombre="clientes" /></span><b>Clientes</b><small>Consulta folios y estado de membresía</small></Link>
        </div>
      </>
    );
  }
  return (
    <>
      <div className="kpis">
        <div className="card kpi"><span className="kpi-icono"><Icono nombre="asistencias" /></span><small>Asistencias hoy</small><b>{hoy.length}</b></div>
        <div className="card kpi"><span className="kpi-icono alerta"><Icono nombre="membresias" /></span><small>Membresías por vencer (7 días)</small><b>{porVencer.length}</b></div>
      </div>
      <div className="accesos">
        <Link to="/clientes" className="acceso"><Icono nombre="clientes" /> Nuevo cliente</Link>
        <Link to="/membresias" className="acceso"><Icono nombre="membresias" /> Cobrar membresía</Link>
        <Link to="/asistencias" className="acceso"><Icono nombre="asistencias" /> Registrar entrada</Link>
      </div>
      <div className="card">
        <h3>Recordatorios pendientes</h3>
        {porVencer.length === 0 ? <p className="vacio">✅ No hay membresías por vencer esta semana.</p> : (
          <table>
            <thead><tr><th>Folio</th><th>Cliente</th><th>Teléfono</th><th>Vence</th></tr></thead>
            <tbody>{porVencer.map(c => (
              <tr key={c.id_cliente}><td>{c.id_cliente}</td><td>{c.nombre}</td><td>{c.telefono}</td><td>{c.fecha_fin}</td></tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
