import { describe, expect, it } from 'vitest'
import { assertKopecks, formatRub, multiplyKopecks, sumKopecks } from '../../app/domain/money'

const NBSP = '\u00A0'

describe('денежные расчёты в копейках', () => {
  it('форматирует итог 13 178 600 копеек как 131 786 ₽ в локали ru-RU', () => {
    expect(formatRub(13_178_600)).toBe(`131${NBSP}786${NBSP}₽`)
  })

  it('форматирует целые рубли и копейки без float-арифметики', () => {
    expect(formatRub(203_800)).toBe(`2${NBSP}038${NBSP}₽`)
    expect(formatRub(0)).toBe(`0${NBSP}₽`)
    expect(formatRub(50)).toBe(`0,50${NBSP}₽`)
    expect(formatRub(123_456)).toBe(`1${NBSP}234,56${NBSP}₽`)
    expect(formatRub(-123_456)).toBe(`−1${NBSP}234,56${NBSP}₽`)
  })

  it('умножает цену за единицу на количество в целых копейках', () => {
    expect(multiplyKopecks(203_800, 8)).toBe(1_630_400)
    expect(multiplyKopecks(905_00, 32)).toBe(2_896_000)
    expect(multiplyKopecks(487_000, 10)).toBe(4_870_000)
    expect(multiplyKopecks(0, 4)).toBe(0)
  })

  it('складывает копейки без потери точности', () => {
    const lineTotals = [
      1_630_400,
      2_896_000,
      492_000,
      455_000,
      588_000,
      371_000,
      152_000,
      4_870_000,
      1_724_200,
    ]

    expect(sumKopecks(lineTotals)).toBe(13_178_600)
    expect(sumKopecks([10, 20, 30])).toBe(60)
    expect(sumKopecks([])).toBe(0)
  })

  it('отклоняет нецелые значения и дробное количество', () => {
    expect(() => assertKopecks(10.5)).toThrow(TypeError)
    expect(() => formatRub(Number.NaN)).toThrow(TypeError)
    expect(() => multiplyKopecks(203_800, 1.5)).toThrow(TypeError)
    expect(() => sumKopecks([100, 20.5])).toThrow(TypeError)
  })
})
