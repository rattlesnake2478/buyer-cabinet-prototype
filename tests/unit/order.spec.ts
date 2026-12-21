import { describe, expect, it } from 'vitest'
import { baseOrder } from '../../app/data/order'
import type { OrderData } from '../../app/domain/order'
import {
  calculateTotalKopecks,
  getLineTotalKopecks,
  getMatchedItems,
  getPendingItems,
  isMatchedItem,
  validateOrderData,
} from '../../app/domain/order'

function cloneOrder(): OrderData {
  return structuredClone(baseOrder)
}

describe('данные заявки № 853933', () => {
  it('проходит проверку инвариантов исходного order.json', () => {
    expect(() => validateOrderData(baseOrder)).not.toThrow()
    expect(baseOrder.number).toBe('853933')
    expect(baseOrder.currency).toBe('RUB')
    expect(baseOrder.paymentStatus).toBe('unpaid')
    expect(baseOrder.items).toHaveLength(10)
    expect(baseOrder.totalCount).toBe(10)
    expect(baseOrder.processedCount).toBe(9)
  })

  it('содержит 9 подобранных и 1 ожидающую подбора позицию', () => {
    expect(getMatchedItems(baseOrder.items)).toHaveLength(9)
    expect(getPendingItems(baseOrder.items)).toHaveLength(1)
  })

  it('сумма строк подобранных позиций равна 13 178 600 копеек', () => {
    const lineTotals = getMatchedItems(baseOrder.items).map(item => item.lineTotalKopecks)
    const sum = lineTotals.reduce((total, value) => total + value, 0)

    expect(sum).toBe(13_178_600)
    expect(calculateTotalKopecks(baseOrder.items)).toBe(13_178_600)
    expect(baseOrder.totalKopecks).toBe(13_178_600)
  })

  it('для каждой подобранной позиции цена × количество = сумма строки', () => {
    for (const item of getMatchedItems(baseOrder.items)) {
      expect(isMatchedItem(item)).toBe(true)
      expect(getLineTotalKopecks(item)).toBe(item.lineTotalKopecks)
    }
  })

  it('позиция № 10 ожидает подбора, не имеет цены, суммы, артикула и срока', () => {
    const pending = baseOrder.items.find(item => item.id === 10)

    expect(pending).toBeDefined()
    expect(pending).toMatchObject({
      id: 10,
      clientName: 'Тройник DN160/110 45°',
      quantity: 4,
      unit: 'шт.',
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: 'pending',
    })
    expect(getLineTotalKopecks(pending!)).toBeNull()
  })

  it('pending-позиция не учитывается в итоге даже при нулевой цене', () => {
    const order = cloneOrder()
    const pending = order.items.find(item => item.id === 10)!
    pending.status = 'pending'
    pending.unitPriceKopecks = 0
    pending.lineTotalKopecks = 0

    expect(calculateTotalKopecks(order.items)).toBe(13_178_600)
  })

  it('валидатор замечает расхождение суммы строки и итога', () => {
    const brokenLine = cloneOrder()
    brokenLine.items[0]!.lineTotalKopecks = 1_630_401
    expect(() => validateOrderData(brokenLine)).toThrow(/сумма строки/)

    const brokenTotal = cloneOrder()
    brokenTotal.totalKopecks = 13_178_601
    expect(() => validateOrderData(brokenTotal)).toThrow(/Итог по позициям/)
  })

  it('валидатор не пропускает pending-позицию с ценой', () => {
    const brokenPending = cloneOrder()
    brokenPending.items[9]!.unitPriceKopecks = 100
    expect(() => validateOrderData(brokenPending)).toThrow(/не должна иметь цену/)
  })
})
