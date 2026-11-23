const { calcularIMC, clasificarIMC } = require('../src/services/nutricion.service');
const { estadoMembresia, calcularFechaFin } = require('../src/services/membresia.service');

test('calcula el IMC con un decimal', () => {
  expect(calcularIMC(70, 1.75)).toBe(22.9);
  expect(clasificarIMC(22.9)).toBe('Peso normal');
});

test('rechaza datos inválidos', () => {
  expect(() => calcularIMC(0, 1.70)).toThrow();
});

test('detecta una membresía por vencer', () => {
  const hoy = new Date('2026-11-01T12:00:00Z');
  expect(estadoMembresia('2026-11-05', hoy)).toBe('POR_VENCER');
  expect(estadoMembresia('2026-10-30', hoy)).toBe('VENCIDA');
  expect(estadoMembresia('2026-12-30', hoy)).toBe('VIGENTE');
});

test('calcula la fecha de fin', () => {
  expect(calcularFechaFin('2026-11-01', 30)).toBe('2026-12-01');
});

test('clasifica el IMC según la OMS', () => {
  expect(clasificarIMC(17)).toBe('Bajo peso');
  expect(clasificarIMC(27)).toBe('Sobrepeso');
  expect(clasificarIMC(32)).toBe('Obesidad');
});
