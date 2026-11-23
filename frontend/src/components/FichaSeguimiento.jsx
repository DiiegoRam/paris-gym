import { GraficaLinea } from './Graficas.jsx';

const ETIQUETA = { VIGENTE: 'Vigente', POR_VENCER: 'Por vencer', VENCIDA: 'Vencida', SIN_MEMBRESIA: 'Sin membresía' };

// Muestra membresía, rutina, plan alimenticio y progreso de un cliente
export default function FichaSeguimiento({ data }) {
  const { cliente, rutina, plan, mediciones } = data;
  const ultima = mediciones[mediciones.length - 1];
  const primera = mediciones[0];
  const cambio = ultima && primera && mediciones.length > 1 ? (ultima.peso_kg - primera.peso_kg).toFixed(1) : null;

  return (
    <>
      <div className="kpis">
        <div className="card"><small>Membresía</small>
          <b><span className={'badge ' + cliente.estado}>{ETIQUETA[cliente.estado]}</span></b>
          <small>{cliente.fecha_fin ? `Vence: ${cliente.fecha_fin}` : ''}</small></div>
        <div className="card"><small>Peso actual</small><b>{ultima ? `${ultima.peso_kg} kg` : '—'}</b>
          <small>{cambio !== null ? `${cambio > 0 ? '+' : ''}${cambio} kg desde el inicio` : ''}</small></div>
        <div className="card"><small>IMC actual</small><b>{ultima ? ultima.imc : '—'}</b><small>{ultima?.clasificacion}</small></div>
      </div>

      <div className="dos-col">
        <div className="card">
          <h3>Rutina asignada</h3>
          {rutina ? (<>
            <p><b>{rutina.nombre}</b><br /><small>Asignada el {rutina.fecha_asignacion}{rutina.entrenador ? ` por ${rutina.entrenador}` : ''}</small></p>
            <pre className="texto">{rutina.ejercicios}</pre>
          </>) : <p className="vacio">Sin rutina asignada.</p>}
        </div>
        <div className="card">
          <h3>Plan alimenticio</h3>
          {plan ? (<>
            <p><small>Desde el {plan.fecha}{plan.calorias_dia ? ` · ${plan.calorias_dia} kcal/día` : ''}</small></p>
            <pre className="texto">{plan.descripcion}</pre>
            <p className="nota">Plan informativo; no sustituye la valoración de un nutriólogo.</p>
          </>) : <p className="vacio">Sin plan alimenticio asignado.</p>}
        </div>
      </div>

      <div className="card">
        <h3>Progreso de peso</h3>
        <GraficaLinea datos={mediciones} campo="peso_kg" etiqueta="Peso" unidad=" kg" />
      </div>
      <div className="card">
        <h3>Progreso de IMC</h3>
        <GraficaLinea datos={mediciones} campo="imc" etiqueta="IMC" />
      </div>
    </>
  );
}
