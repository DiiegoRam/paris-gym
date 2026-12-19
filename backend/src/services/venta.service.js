// Reglas de la venta de productos (sin tocar la base de datos, fácil de probar)

const METODOS = ['EFECTIVO', 'TRANSFERENCIA', 'TARJETA'];

// Valida los artículos del carrito y junta los repetidos: [{ id_producto, cantidad }]
function normalizarItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Agrega al menos un producto');
  const juntos = new Map();
  for (const it of items) {
    const id = Number(it?.id_producto);
    const cant = Number(it?.cantidad);
    if (!Number.isInteger(id) || id < 1) throw new Error('Producto no válido');
    if (!Number.isInteger(cant) || cant < 1 || cant > 999) throw new Error('La cantidad debe ser un número entero de 1 a 999');
    juntos.set(id, (juntos.get(id) || 0) + cant);
  }
  // Orden fijo para bloquear filas siempre en el mismo orden (evita bloqueos cruzados)
  return [...juntos.entries()].sort((a, b) => a[0] - b[0]).map(([id_producto, cantidad]) => ({ id_producto, cantidad }));
}

// Suma en centavos para evitar errores de decimales
function calcularTotal(lineas) {
  const centavos = lineas.reduce((s, l) => s + Math.round(Number(l.precio_unitario) * 100) * l.cantidad, 0);
  return centavos / 100;
}

module.exports = { METODOS, normalizarItems, calcularTotal };
