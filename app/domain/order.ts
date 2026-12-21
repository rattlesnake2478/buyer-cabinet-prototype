import { multiplyKopecks, sumKopecks } from './money'

export type ItemStatus = 'matched' | 'pending'
export type PaymentStatus = 'unpaid' | 'paid'

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface Invoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: ItemStatus
  /** Пометка для позиции, добавленной только в учебном демо-сценарии. */
  isDemoAddition?: boolean
}

export interface OrderData {
  number: string
  paymentStatus: PaymentStatus
  processedCount: number
  totalCount: number
  currency: string
  totalKopecks: number
  payer: Payer
  invoice: Invoice
  items: OrderItem[]
  processingNote: string
}

export function isMatchedItem(
  item: OrderItem,
): item is OrderItem & { unitPriceKopecks: number; lineTotalKopecks: number } {
  return item.status === 'matched'
    && item.unitPriceKopecks !== null
    && item.lineTotalKopecks !== null
}

export function getMatchedItems(items: readonly OrderItem[]): OrderItem[] {
  return items.filter(isMatchedItem)
}

export function getPendingItems(items: readonly OrderItem[]): OrderItem[] {
  return items.filter(item => item.status === 'pending')
}

/**
 * Сумма по позиции всегда проверяется через целочисленное умножение копеек.
 */
export function getLineTotalKopecks(item: OrderItem): number | null {
  if (item.unitPriceKopecks === null) return null
  return multiplyKopecks(item.unitPriceKopecks, item.quantity)
}

/**
 * Итог считается только по оценённым (matched) позициям.
 * Pending-позиции никогда не превращаются в 0 ₽ и не входят в сумму.
 */
export function calculateTotalKopecks(items: readonly OrderItem[]): number {
  const lineTotals = items
    .filter(isMatchedItem)
    .map(item => item.lineTotalKopecks)

  return sumKopecks(lineTotals)
}

/**
 * Проверяет инварианты исходного order.json:
 * целочисленность, соответствие сумм строк, количества и итога.
 */
export function validateOrderData(order: OrderData): void {
  if (!Number.isSafeInteger(order.totalKopecks)) {
    throw new TypeError('totalKopecks должен быть целым числом копеек')
  }

  if (order.items.length !== order.totalCount) {
    throw new Error(`Количество позиций (${order.items.length}) не совпадает с totalCount (${order.totalCount})`)
  }

  for (const item of order.items) {
    if (item.status === 'matched') {
      if (!isMatchedItem(item)) {
        throw new Error(`Позиция № ${item.id}: у подобранной позиции отсутствует цена или сумма`)
      }

      if (!Number.isSafeInteger(item.unitPriceKopecks) || !Number.isSafeInteger(item.lineTotalKopecks)) {
        throw new Error(`Позиция № ${item.id}: цена и сумма должны быть целыми копейками`)
      }

      if (getLineTotalKopecks(item) !== item.lineTotalKopecks) {
        throw new Error(`Позиция № ${item.id}: сумма строки не равна цене × количеству`)
      }

      if (!item.supplierName || !item.supplierSku) {
        throw new Error(`Позиция № ${item.id}: у подобранной позиции нет товара или артикула поставщика`)
      }
    }

    if (item.status === 'pending' && (item.unitPriceKopecks !== null || item.lineTotalKopecks !== null)) {
      throw new Error(`Позиция № ${item.id}: ожидающая подбора позиция не должна иметь цену или сумму`)
    }
  }

  const matchedCount = getMatchedItems(order.items).length
  if (matchedCount !== order.processedCount) {
    throw new Error(`Количество подобранных позиций (${matchedCount}) не совпадает с processedCount (${order.processedCount})`)
  }

  const total = calculateTotalKopecks(order.items)
  if (total !== order.totalKopecks) {
    throw new Error(`Итог по позициям (${total}) не совпадает с totalKopecks (${order.totalKopecks})`)
  }
}
