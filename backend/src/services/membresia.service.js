// Fecha local en formato AAAA-MM-DD (evita desfases por zona horaria)
function fechaLocal(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function calcularFechaFin(fechaInicio, duracionDias) {
  const fin = new Date(fechaInicio + 'T00:00:00');
  fin.setDate(fin.getDate() + Number(duracionDias));
  return fechaLocal(fin);
}

function estadoMembresia(fechaFin, hoy = new Date()) {
  if (!fechaFin) return 'SIN_MEMBRESIA';
  const h = new Date(fechaLocal(hoy) + 'T00:00:00');
  const dias = Math.round((new Date(fechaFin + 'T00:00:00') - h) / 86400000);
  if (dias < 0) return 'VENCIDA';
  if (dias <= 7) return 'POR_VENCER';
  return 'VIGENTE';
}

module.exports = { fechaLocal, calcularFechaFin, estadoMembresia };
