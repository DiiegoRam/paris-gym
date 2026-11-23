function calcularIMC(pesoKg, estaturaM) {
  if (pesoKg <= 0 || estaturaM <= 0) throw new Error('Datos inválidos');
  return +(pesoKg / (estaturaM * estaturaM)).toFixed(1);
}

function clasificarIMC(imc) {
  if (imc < 18.5) return 'Bajo peso';
  if (imc < 25) return 'Peso normal';
  if (imc < 30) return 'Sobrepeso';
  return 'Obesidad';
}

module.exports = { calcularIMC, clasificarIMC };
