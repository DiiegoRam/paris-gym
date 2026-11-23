import { useEffect, useRef, useState } from 'react';
import api, { mensajeError } from '../api';

// Mensajería entre entrenador y cliente (se actualiza cada 10 segundos)
export default function Mensajes() {
  const [contactos, setContactos] = useState([]);
  const [actual, setActual] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const fin = useRef(null);

  useEffect(() => { api.get('/mensajes/contactos').then(r => setContactos(r.data)); }, []);

  useEffect(() => {
    if (!actual) return;
    const cargar = () => api.get(`/mensajes/${actual.id_usuario}`).then(r => setMensajes(r.data));
    cargar();
    const t = setInterval(cargar, 10000);
    return () => clearInterval(t);
  }, [actual]);

  useEffect(() => { fin.current?.scrollIntoView({ behavior: 'smooth' }); }, [mensajes]);

  const enviar = async e => {
    e.preventDefault();
    try {
      await api.post('/mensajes', { id_receptor: actual.id_usuario, contenido: texto });
      setTexto(''); setError('');
      const r = await api.get(`/mensajes/${actual.id_usuario}`); setMensajes(r.data);
    } catch (err) { setError(mensajeError(err)); }
  };

  return (
    <>
      <div className="chat">
        <div className="card contactos">
          {contactos.length === 0 && <p className="vacio">No hay contactos disponibles.</p>}
          {contactos.map(c => (
            <button key={c.id_usuario} className={actual?.id_usuario === c.id_usuario ? 'contacto activo' : 'contacto'} onClick={() => setActual(c)}>
              <b>{c.nombre}</b><small>{c.detalle}</small>
            </button>
          ))}
        </div>
        <div className="card conversacion">
          {!actual ? <p className="vacio">Elige un contacto para ver la conversación.</p> : (<>
            <h3>{actual.nombre}</h3>
            <div className="burbujas">
              {mensajes.length === 0 && <p className="vacio">Aún no hay mensajes.</p>}
              {mensajes.map(m => (
                <div key={m.id_mensaje} className={m.mio ? 'burbuja mia' : 'burbuja'}>
                  {m.contenido}<small>{m.fecha.slice(0, 16).replace('T', ' ')}</small>
                </div>
              ))}
              <div ref={fin} />
            </div>
            {error && <p className="error">{error}</p>}
            <form className="fila" onSubmit={enviar}>
              <input placeholder="Escribe un mensaje…" value={texto} onChange={e => setTexto(e.target.value)} required />
              <button>Enviar</button>
            </form>
          </>)}
        </div>
      </div>
    </>
  );
}
