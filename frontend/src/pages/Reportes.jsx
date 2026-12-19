import { useEffect, useState } from 'react';
import api from '../api';
import { GraficaBarras } from '../components/Graficas.jsx';

const pesos = v => '$' + Number(v).toLocaleString('es-MX', { maximumFractionDigits: 0 });
const diaMes = f => String(f).slice(8, 10) + '/' + String(f).slice(5, 7);
const hoy = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const haceDias = n => { const d = new Date(); d.setDate(d.getDate() - n); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export default function Reportes() {
  const [desde, setDesde] = useState(haceDias(29));
  const [hasta, setHasta] = useState(hoy());
  const [resumen, setResumen] = useState(null);
  const [ing, setIng] = useState(null);
  const [asi, setAsi] = useState(null);
  const [ven, setVen] = useState(null);

  const cargar = () => {
    const params = { desde, hasta };
    api.get('/reportes/ingresos', { params }).then(r => setIng(r.data));
    api.get('/reportes/asistencias', { params }).then(r => setAsi(r.data));
    api.get('/reportes/ventas', { params }).then(r => setVen(r.data));
  };
  useEffect(() => { api.get('/reportes/resumen').then(r => setResumen(r.data)); cargar(); }, []);

  return (
    <>
      {resumen && (
        <div className="kpis">
          <div className="card"><small>Clientes activos</small><b>{resumen.clientes_activos}</b></div>
          <div className="card"><small>Membresías vigentes</small><b>{resumen.membresias_vigentes}</b></div>
          <div className="card"><small>Ingresos del mes</small><b>{pesos(resumen.ingresos_mes)}</b></div>
          <div className="card"><small>Asistencias del mes</small><b>{resumen.asistencias_mes}</b></div>
          <div className="card"><small>Venta de productos del mes</small><b>{pesos(resumen.ventas_mes)}</b></div>
          <div className="card"><small>Productos con pocas piezas</small><b>{resumen.productos_bajo_stock}</b></div>
        </div>
      )}

      <div className="card fila">
        <label className="campo">Desde<input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label>
        <label className="campo">Hasta<input type="date" value={hasta} onChange={e => setHasta(e.target.value)} /></label>
        <button onClick={cargar}>Actualizar</button>
        <button className="sec" onClick={() => window.print()}>Imprimir / PDF</button>
      </div>

      {ing && (<>
        <div className="card">
          <h3>Ingresos por día · Total: {pesos(ing.total)}</h3>
          <GraficaBarras datos={ing.porDia} x="fecha" y="total" formato={pesos} etiquetaX={diaMes} />
        </div>
        <div className="dos-col">
          <div className="card">
            <h3>Por tipo de membresía</h3>
            <table><thead><tr><th>Tipo</th><th>Pagos</th><th>Total</th></tr></thead>
              <tbody>{ing.porTipo.map(t => <tr key={t.nombre}><td>{t.nombre}</td><td>{t.pagos}</td><td>{pesos(t.total)}</td></tr>)}</tbody></table>
          </div>
          <div className="card">
            <h3>Por método de pago</h3>
            <table><thead><tr><th>Método</th><th>Pagos</th><th>Total</th></tr></thead>
              <tbody>{ing.porMetodo.map(m => <tr key={m.metodo}><td>{m.metodo}</td><td>{m.pagos}</td><td>{pesos(m.total)}</td></tr>)}</tbody></table>
          </div>
        </div>
      </>)}

      {ven && (<>
        <div className="card">
          <h3>Venta de productos por día · Total: {pesos(ven.total)}</h3>
          <GraficaBarras datos={ven.porDia} x="fecha" y="total" formato={pesos} etiquetaX={diaMes} />
        </div>
        <div className="dos-col">
          <div className="card">
            <h3>Productos más vendidos</h3>
            <table><thead><tr><th>Producto</th><th>Piezas</th><th>Total</th></tr></thead>
              <tbody>{ven.porProducto.map(p => <tr key={p.nombre}><td>{p.nombre}</td><td>{p.piezas}</td><td>{pesos(p.total)}</td></tr>)}
                {ven.porProducto.length === 0 && <tr><td colSpan="3" className="vacio">Sin ventas en el periodo</td></tr>}</tbody></table>
          </div>
          <div className="card">
            <h3>Ventas por método de pago</h3>
            <table><thead><tr><th>Método</th><th>Ventas</th><th>Total</th></tr></thead>
              <tbody>{ven.porMetodo.map(m => <tr key={m.metodo}><td>{m.metodo}</td><td>{m.ventas}</td><td>{pesos(m.total)}</td></tr>)}
                {ven.porMetodo.length === 0 && <tr><td colSpan="3" className="vacio">Sin ventas en el periodo</td></tr>}</tbody></table>
          </div>
        </div>
      </>)}

      {asi && (<>
        <div className="card">
          <h3>Asistencias por día · Total: {asi.total}</h3>
          <GraficaBarras datos={asi.porDia} x="fecha" y="total" etiquetaX={diaMes} />
        </div>
        <div className="card">
          <h3>Horas de mayor afluencia</h3>
          <GraficaBarras datos={asi.porHora} x="hora" y="total" etiquetaX={h => `${h}:00`} />
        </div>
      </>)}
    </>
  );
}
