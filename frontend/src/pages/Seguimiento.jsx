import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';
import FichaSeguimiento from '../components/FichaSeguimiento.jsx';

// Pantalla del entrenador: rutinas, mediciones (IMC) y plan alimenticio
export default function Seguimiento() {
  const [folio, setFolio] = useState('');
  const [data, setData] = useState(null);
  const [rutinas, setRutinas] = useState([]);
  const [aviso, setAviso] = useState({ txt: '', ok: true });
  const [idRutina, setIdRutina] = useState('');
  const [nueva, setNueva] = useState({ nombre: '', ejercicios: '' });
  const [med, setMed] = useState({ peso_kg: '', estatura_m: '' });
  const [plan, setPlan] = useState({ descripcion: '', calorias_dia: '' });

  const cargarRutinas = () => api.get('/seguimiento/rutinas').then(r => setRutinas(r.data));
  useEffect(() => { cargarRutinas(); }, []);

  const avisar = (txt, ok = true) => setAviso({ txt, ok });
  const buscar = async e => {
    e?.preventDefault();
    try { const r = await api.get(`/seguimiento/cliente/${folio}`); setData(r.data); avisar(''); }
    catch (err) { setData(null); avisar(mensajeError(err), false); }
  };
  const enviar = async (url, cuerpo, limpiar) => {
    try {
      const r = await api.post(url, { id_cliente: data.cliente.id_cliente, ...cuerpo });
      avisar(r.data.msg); limpiar?.(); buscar();
    } catch (err) { avisar(mensajeError(err), false); }
  };
  const crearRutina = async e => {
    e.preventDefault();
    try {
      const r = await api.post('/seguimiento/rutinas', nueva);
      await cargarRutinas(); setIdRutina(String(r.data.id_rutina));
      setNueva({ nombre: '', ejercicios: '' }); avisar(r.data.msg);
    } catch (err) { avisar(mensajeError(err), false); }
  };

  return (
    <>
      <form className="card fila" onSubmit={buscar}>
        <input type="number" placeholder="Folio del cliente" value={folio} onChange={e => setFolio(e.target.value)} required />
        <button>Consultar</button>
      </form>
      {aviso.txt && <p className={aviso.ok ? 'aviso' : 'error'}>{aviso.txt}</p>}

      {data && (<>
        <h2>{data.cliente.nombre} <small>· Folio {data.cliente.id_cliente}</small></h2>

        <div className="dos-col">
          <div className="card">
            <h3>Asignar rutina</h3>
            <div className="fila">
              <select value={idRutina} onChange={e => setIdRutina(e.target.value)}>
                <option value="">Elige una rutina del catálogo</option>
                {rutinas.map(r => <option key={r.id_rutina} value={r.id_rutina}>{r.nombre}</option>)}
              </select>
              <button type="button" disabled={!idRutina} onClick={() => enviar('/seguimiento/asignar-rutina', { id_rutina: idRutina })}>Asignar</button>
            </div>
            <details>
              <summary>+ Crear una rutina nueva</summary>
              <form className="columna" onSubmit={crearRutina}>
                <input placeholder="Nombre (ej. Principiante - pierna)" value={nueva.nombre} onChange={e => setNueva({ ...nueva, nombre: e.target.value })} required />
                <textarea rows="5" placeholder={'Un ejercicio por renglón, ej.:\nSentadilla 4x12\nPrensa 4x10'} value={nueva.ejercicios} onChange={e => setNueva({ ...nueva, ejercicios: e.target.value })} required />
                <button>Guardar en el catálogo</button>
              </form>
            </details>
          </div>

          <div className="card">
            <h3>Registrar medición</h3>
            <form className="fila" onSubmit={e => { e.preventDefault(); enviar('/seguimiento/mediciones', med, () => setMed({ ...med, peso_kg: '' })); }}>
              <input type="number" step="0.1" placeholder="Peso (kg)" value={med.peso_kg} onChange={e => setMed({ ...med, peso_kg: e.target.value })} required />
              <input type="number" step="0.01" placeholder="Estatura (m, ej. 1.70)" value={med.estatura_m} onChange={e => setMed({ ...med, estatura_m: e.target.value })} required />
              <button>Guardar y calcular IMC</button>
            </form>
          </div>
        </div>

        <div className="card">
          <h3>Asignar plan alimenticio</h3>
          <form className="columna" onSubmit={e => { e.preventDefault(); enviar('/seguimiento/planes', plan, () => setPlan({ descripcion: '', calorias_dia: '' })); }}>
            <textarea rows="5" placeholder={'Desayuno: ...\nComida: ...\nCena: ...'} value={plan.descripcion} onChange={e => setPlan({ ...plan, descripcion: e.target.value })} required />
            <div className="fila">
              <input type="number" placeholder="Calorías por día (opcional)" value={plan.calorias_dia} onChange={e => setPlan({ ...plan, calorias_dia: e.target.value })} />
              <button>Asignar plan</button>
            </div>
          </form>
        </div>

        <FichaSeguimiento data={data} />
      </>)}
    </>
  );
}
