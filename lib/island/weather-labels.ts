// Textos del tiempo (códigos WMO de Open-Meteo). Se usa en el cliente.

const DESCRIPTIONS: [number[], string][] = [
  [[0], "Despejado"],
  [[1], "Casi despejado"],
  [[2], "Algunas nubes"],
  [[3], "Nublado"],
  [[45, 48], "Niebla"],
  [[51, 53, 55, 56, 57], "Llovizna"],
  [[61, 63, 65, 66, 67, 80, 81, 82], "Lluvia"],
  [[71, 73, 75, 77, 85, 86], "Nieve"],
  [[95, 96, 99], "Tormenta"],
];

export function describeWeather(code: number) {
  return DESCRIPTIONS.find(([codes]) => codes.includes(code))?.[1] ?? "Variable";
}
