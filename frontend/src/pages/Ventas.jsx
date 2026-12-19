import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';

const pesos = v => '$' + Number(v).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hora = f => String(f).slice(11, 16);

export default function Ventas() {
  const [productos, setProductos] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [carrito, setCarrito] = useState([]); // [{ ...producto, cantidad }]
  const [metodo, setMetodo] = useState('EFECTIVO');
  const [folio, setFolio] = useState('');
  const [hoy, setHoy] = useState({ total: 0, ventas: [] });
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState(false);
  const [cobrando, setCobrando] = useState(false);

  const cargarProductos = () => api.get('/productos').then(r => setProductos(r.data));
  const cargarHoy = () => api.get('/ventas/hoy').then(r => setHoy(r.data));
  useEffect(() => { cargarProductos(); cargarHoy(); }, []);

  const mostrar = (msg, esError = false) => { setAviso(msg); setError(esError); };

  const agregar = p => {
    const en = carrito.find(c => c.id_producto === p.id_producto);
    if ((en?.cantidad || 0) >= p.stock) return mostrar(`Solo hay ${p.stock} pieza(s) de "${p.nombre}"`, true);
    setAviso('');
    setCarrito(en
      ? carrito.map(c => c.id_producto === p.id_producto ? { ...c, cantidad: c.cantidad + 1 } : c)
      : [...carrito, { ...p, cantidad: 1 }]);
  };
  const cambiar = (id, delta) => setCarrito(carrito
    .map(c => c.id_producto === id ? { ...c, cantidad: Math.min(c.stock, c.cantidad + delta) } : c)
    .filter(c => c.cantidad > 0));
  const quitar = id => setCarrito(carrito.filter(c => c.id_producto !== id));

  const total = carrito.reduce((s, c) => s + Math.round(c.precio * 100) * c.cantidad, 0) / 100;

  const cobrar = async () => {
    setCobrando(true);
    try {
      const { data } = await api.post('/ventas', {
        items: carrito.map(c => ({ id_producto: c.id_producto, cantidad: c.cantidad })),
        metodo, id_cliente: folio || undefined,
      });
      mostrar(`Venta #${data.id_venta} registrada. Cobrado: ${pesos(data.total)}`);
      setCarrito([]); setFolio('');
    } catch (err) { mostrar(mensajeError(err), true); }
    finally { setCobrando(false); cargarProductos(); cargarHoy(); }
  };

  const visibles = productos.filter(p => `${p.nombre} ${p.categoria}`.toLowerCase().includes(buscar.toLowerCase()));

  return (
    <>
      {aviso && <p className={error ? 'error' : 'aviso'}>{aviso}</p>}

      <div className="pos">
        <div className="card">
          <h3>Productos</h3>
          <input className="pos-buscar" placeholder="Buscar producto…" value={buscar} onChange={e => setBuscar(e.target.value)} />
          <div className="pos-grid">
            {visibles.map(p => (
              <button key={p.id_producto} className="producto" disabled={p.stock === 0} onClick={() => agregar(p)}>
                <small>{p.categoria}</small>
                <b>{p.nombre}</b>
                <span>{pesos(p.precio)}</span>
                <em className={p.stock === 0 ? 'agotado' : p.bajo_stock ? 'poco' : ''}>
                  {p.stock === 0 ? 'Agotado' : `${p.stock} en stock`}
                </em>
              </button>
            ))}
            {visibles.length === 0 && <p className="vacio">No hay productos que coincidan</p>}
          </div>
        </div>

        <div className="card carrito">
          <h3>Venta actual</h3>
          {carrito.length === 0 ? <p className="vacio">Toca un producto para agregarlo</p> : (
            <ul>
              {carrito.map(c => (
                <li key={c.id_producto}>
                  <div className="carrito-nombre"><b>{c.nombre}</b><small>{pesos(c.precio)} c/u</small></div>
                  <div className="cantidad">
                    <button className="sec" onClick={() => cambiar(c.id_producto, -1)} aria-label="Quitar uno">−</button>
                    <span>{c.cantidad}</span>
                    <button className="sec" onClick={() => cambiar(c.id_producto, 1)} disabled={c.cantidad >= c.stock} aria-label="Agregar uno">+</button>
                  </div>
                  <span className="subtotal">{pesos(c.precio * c.cantidad)}</span>
                  <button className="sec" onClick={() => quitar(c.id_producto)} aria-label="Quitar producto">✕</button>
                </li>
              ))}
            </ul>
          )}
          <div className="total-venta"><span>Total</span><b>{pesos(total)}</b></div>
          <div className="fila">
            <select value={metodo} onChange={e => setMetodo(e.target.value)}>
              <option value="EFECTIVO">Efectivo</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="TARJETA">Tarjeta</option>
            </select>
            <input type="number" min="1" placeholder="Folio del cliente (opcional)" value={folio} onChange={e => setFolio(e.target.value)} />
          </div>
          <button className="cobrar" disabled={!carrito.length || cobrando} onClick={cobrar}>
            {cobrando ? 'Registrando…' : `Cobrar ${pesos(total)}`}
          </button>
          {carrito.length > 0 && <button className="sec" onClick={() => setCarrito([])}>Vaciar</button>}
        </div>
      </div>

      <div className="card">
        <h3>Ventas de hoy · Total: {pesos(hoy.total)}</h3>
        <div className="tabla-scroll">
          <table>
            <thead><tr><th>#</th><th>Hora</th><th>Productos</th><th>Cliente</th><th>Pago</th><th>Total</th></tr></thead>
            <tbody>
              {hoy.ventas.map(v => (
                <tr key={v.id_venta}><td>{v.id_venta}</td><td>{hora(v.fecha)}</td><td>{v.detalle}</td><td>{v.cliente || '—'}</td><td>{v.metodo}</td><td>{pesos(v.total)}</td></tr>
              ))}
              {hoy.ventas.length === 0 && <tr><td colSpan="6" className="vacio">Aún no hay ventas hoy</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
