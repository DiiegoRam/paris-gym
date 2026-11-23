import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';
import FichaSeguimiento from '../components/FichaSeguimiento.jsx';

// Panel del cliente: su membresía, rutina, dieta y progreso
export default function MiPanel() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/seguimiento/mi-panel').then(r => setData(r.data)).catch(e => setError(mensajeError(e)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Cargando…</p>;
  return (
    <>
      <div className="saludo">Hola, <b>{data.cliente.nombre.split(' ')[0]}</b> 👋 ¡Qué bueno verte!</div>
      <FichaSeguimiento data={data} />
    </>
  );
}
