import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api';

const vacio = { nombre: '', categoria: '', precio: '', stock: '', stock_minimo: 5 };
const pesos = v => '$' + Number(v).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Productos() {
  const esAdmin = localStorage.getItem('rol') === 'ADMIN';
  const [lista, setLista] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [form, setForm] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState(false);

  const cargar = () => api.get('/productos', { params: { buscar, todos: esAdmin ? 1 : 0 } }).then(r => setLista(r.data));
  useEffect(() => { cargar(); }, []);

  const mostrar = (msg, esError = false) => { setAviso(msg); setError(esError); };
  const campo = k => e => setForm({ ...form, [k]: e.target.value });

  const guardar = async e => {
    e.preventDefault();
    try {
      if (editando) await api.put(`/productos/${editando}`, form);
      else await api.post('/productos', form);
      mostrar(editando ? 'Producto actualizado' : 'Producto registrado');
      setForm(vacio); setEditando(null); cargar();
    } catch (err) { mostrar(mensajeError(err), true); }
  };

  const editar = p => {
    setEditando(p.id_producto);
    setForm({ nombre: p.nombre, categoria: p.categoria, precio: p.precio, stock: p.stock, stock_minimo: p.stock_minimo });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const entrada = async p => {
    const txt = window.prompt(`¿Cuántas piezas de "${p.nombre}" llegaron?`);
    if (txt === null) return;
    try { const { data } = await api.post(`/productos/${p.id_producto}/entrada`, { cantidad: Number(txt) }); mostrar(data.msg); cargar(); }
    catch (err) { mostrar(mensajeError(err), true); }
  };

  const alternar = async p => {
    if (p.activo && !window.confirm(`¿Dar de baja "${p.nombre}"? Ya no aparecerá en ventas.`)) return;
    try { const { data } = await api.patch(`/productos/${p.id_producto}/activo`, { activo: !p.activo }); mostrar(data.msg); cargar(); }
    catch (err) { mostrar(mensajeError(err), true); }
  };

  return (
    <>
      {esAdmin && (
        <form className="card fila" onSubmit={guardar}>
          <input placeholder="Nombre del producto" value={form.nombre} onChange={campo('nombre')} required />
          <input placeholder="Categoría (Bebidas, Suplementos…)" value={form.categoria} onChange={campo('categoria')} />
          <label className="campo">Precio ($)<input type="number" min="0" step="0.01" value={form.precio} onChange={campo('precio')} required /></label>
          <label className="campo">Stock<input type="number" min="0" step="1" value={form.stock} onChange={campo('stock')} required /></label>
          <label className="campo">Avisar con<input type="number" min="0" step="1" value={form.stock_minimo} onChange={campo('stock_minimo')} required /></label>
          <button>{editando ? 'Guardar cambios' : '+ Registrar'}</button>
          {editando && <button type="button" className="sec" onClick={() => { setEditando(null); setForm(vacio); }}>Cancelar</button>}
        </form>
      )}
      {aviso && <p className={error ? 'error' : 'aviso'}>{aviso}</p>}

      <div className="card">
        <div className="fila">
          <input placeholder="Buscar por nombre o categoría…" value={buscar} onChange={e => setBuscar(e.target.value)} onKeyDown={e => e.key === 'Enter' && cargar()} />
          <button className="sec" onClick={cargar}>Buscar</button>
        </div>
        <div className="tabla-scroll">
          <table>
            <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th>{esAdmin && <th></th>}</tr></thead>
            <tbody>
              {lista.map(p => (
                <tr key={p.id_producto} className={p.activo ? '' : 'inactivo'}>
                  <td>{p.nombre}</td><td>{p.categoria}</td><td>{pesos(p.precio)}</td><td>{p.stock}</td>
                  <td>
                    {!p.activo ? <span className="badge SIN_MEMBRESIA">De baja</span>
                      : p.stock === 0 ? <span className="badge VENCIDA">Agotado</span>
                      : p.bajo_stock ? <span className="badge POR_VENCER">Pocas piezas</span>
                      : <span className="badge VIGENTE">Disponible</span>}
                  </td>
                  {esAdmin && (
                    <td className="acciones">
                      <button className="sec" onClick={() => editar(p)}>Editar</button>
                      {p.activo && <button className="sec" onClick={() => entrada(p)}>+ Stock</button>}
                      <button className="sec" onClick={() => alternar(p)}>{p.activo ? 'Dar de baja' : 'Activar'}</button>
                    </td>
                  )}
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan={esAdmin ? 6 : 5} className="vacio">No hay productos registrados</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
