// Gráficas sencillas hechas con SVG (no necesitan librerías extra)

export function GraficaLinea({ datos, campo, etiqueta, unidad = '' }) {
  if (!datos || datos.length === 0) return <p className="vacio">Aún no hay mediciones registradas.</p>;
  const W = 600, H = 220, M = { t: 30, r: 35, b: 40, l: 45 }, IN = 25;
  const vals = datos.map(d => d[campo]);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.15; min -= pad; max += pad;
  const x = i => M.l + IN + (datos.length === 1 ? (W - M.l - M.r - IN) / 2 : (i * (W - M.l - M.r - IN)) / (datos.length - 1));
  const y = v => M.t + ((max - v) * (H - M.t - M.b)) / (max - min);
  const puntos = datos.map((d, i) => `${x(i)},${y(d[campo])}`).join(' ');
  const marcas = [min, (min + max) / 2, max];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="grafica" role="img" aria-label={etiqueta}>
      {marcas.map((m, i) => (
        <g key={i}>
          <line x1={M.l} x2={W - M.r} y1={y(m)} y2={y(m)} className="guia" />
          <text x={M.l - 6} y={y(m) + 4} textAnchor="end" className="eje">{m.toFixed(1)}</text>
        </g>
      ))}
      <polyline points={puntos} className="linea" />
      {datos.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d[campo])} r="5" className="punto" />
          <text x={x(i)} y={y(d[campo]) - 10} textAnchor="middle" className="valor">{d[campo]}{unidad}</text>
          <text x={x(i)} y={H - 15} textAnchor="middle" className="eje">{String(d.fecha).slice(5, 10)}</text>
        </g>
      ))}
    </svg>
  );
}

export function GraficaBarras({ datos, x: campoX, y: campoY, formato = v => v, etiquetaX = v => v }) {
  if (!datos || datos.length === 0) return <p className="vacio">Sin datos en este periodo.</p>;
  const W = 600, H = 240, M = { t: 24, r: 10, b: 40, l: 10 };
  const max = Math.max(...datos.map(d => d[campoY])) || 1;
  const ancho = (W - M.l - M.r) / datos.length;
  const alto = v => (v * (H - M.t - M.b)) / max;
  const verEtiqueta = i => datos.length <= 12 || i % Math.ceil(datos.length / 12) === 0;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="grafica" role="img">
      {datos.map((d, i) => {
        const h = alto(d[campoY]);
        const bx = M.l + i * ancho + ancho * 0.15;
        return (
          <g key={i}>
            <title>{`${etiquetaX(d[campoX])}: ${formato(d[campoY])}`}</title>
            <rect x={bx} y={H - M.b - h} width={ancho * 0.7} height={h} rx="3" className="barra" />
            {datos.length <= 15 && <text x={bx + ancho * 0.35} y={H - M.b - h - 6} textAnchor="middle" className="valor">{formato(d[campoY])}</text>}
            {verEtiqueta(i) && <text x={bx + ancho * 0.35} y={H - 18} textAnchor="middle" className="eje">{etiquetaX(d[campoX])}</text>}
          </g>
        );
      })}
      <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} className="guia" />
    </svg>
  );
}
