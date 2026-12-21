const rublesFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 0,
})

/**
 * Проверяет, что значение — безопасное целое число копеек.
 * Все денежные расчёты в прототипе ведутся только в целых копейках.
 */
export function assertKopecks(value: number, label = 'Сумма'): void {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`${label}: ожидается целое число копеек`)
  }
}

/**
 * Умножает цену за единицу на количество через BigInt,
 * чтобы исключить любую float-арифметику.
 */
export function multiplyKopecks(unitPriceKopecks: number, quantity: number): number {
  assertKopecks(unitPriceKopecks, 'Цена за единицу')
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new TypeError('Количество: ожидается целое неотрицательное число')
  }

  const result = Number(BigInt(unitPriceKopecks) * BigInt(quantity))
  assertKopecks(result, 'Сумма позиции')
  return result
}

/**
 * Складывает целые копейки через BigInt и проверяет безопасность результата.
 */
export function sumKopecks(values: readonly number[]): number {
  const total = values.reduce((accumulator, value) => {
    assertKopecks(value)
    return accumulator + BigInt(value)
  }, 0n)

  const result = Number(total)
  assertKopecks(result, 'Итог')
  return result
}

/**
 * Форматирует копейки в рубли по правилам ru-RU: 13178600 -> «131 786 ₽».
 * Рубли и копейки разделяются целочисленно через BigInt.
 */
export function formatRub(kopecks: number): string {
  assertKopecks(kopecks)

  const sign = kopecks < 0 ? '−' : ''
  const absolute = BigInt(Math.abs(kopecks))
  const rubles = Number(absolute / 100n)
  const remainder = Number(absolute % 100n)
  const whole = rublesFormatter.format(rubles)
  const value = remainder === 0
    ? whole
    : `${whole},${String(remainder).padStart(2, '0')}`

  return `${sign}${value}\u00A0₽`
}
