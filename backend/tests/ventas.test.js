const { normalizarItems, calcularTotal } = require('../src/services/venta.service');

describe('normalizarItems', () => {
  test('junta productos repetidos y los ordena por id', () => {
    expect(normalizarItems([
      { id_producto: 5, cantidad: 1 }, { id_producto: 2, cantidad: 3 }, { id_producto: '5', cantidad: '2' },
    ])).toEqual([{ id_producto: 2, cantidad: 3 }, { id_producto: 5, cantidad: 3 }]);
  });
  test('rechaza carrito vacío o inexistente', () => {
    expect(() => normalizarItems([])).toThrow();
    expect(() => normalizarItems(undefined)).toThrow();
  });
  test('rechaza cantidades inválidas', () => {
    for (const cantidad of [0, -1, 1.5, 'abc', 1000]) {
      expect(() => normalizarItems([{ id_producto: 1, cantidad }])).toThrow();
    }
  });
  test('rechaza productos inválidos', () => {
    expect(() => normalizarItems([{ id_producto: 'x', cantidad: 1 }])).toThrow();
    expect(() => normalizarItems([null])).toThrow();
  });
});

describe('calcularTotal', () => {
  test('suma sin errores de decimales', () => {
    expect(calcularTotal([{ precio_unitario: 0.1, cantidad: 3 }])).toBe(0.3);
    expect(calcularTotal([{ precio_unitario: 12, cantidad: 2 }, { precio_unitario: 45.5, cantidad: 1 }])).toBe(69.5);
  });
});
