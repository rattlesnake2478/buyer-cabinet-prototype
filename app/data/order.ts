import rawOrder from '../../order.json'
import type { OrderData } from '../domain/order'
import { validateOrderData } from '../domain/order'

/**
 * Единственный источник данных прототипа — исходный order.json в корне проекта.
 * Сам файл не изменяется; проверка инвариантов выполняется при импорте модуля.
 */
export const baseOrder = rawOrder as unknown as OrderData

validateOrderData(baseOrder)
