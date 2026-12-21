import { formatRub } from './money'
import type { OrderData, OrderItem, PaymentStatus } from './order'
import { calculateTotalKopecks, getMatchedItems, getPendingItems } from './order'

export type ProcessingStage = 'received' | 'matching' | 'offer_ready' | 'in_work'

export const PROCESSING_STAGE_ORDER = [
  'received',
  'matching',
  'offer_ready',
  'in_work',
] as const satisfies readonly ProcessingStage[]

export interface StageDefinition {
  label: string
  shortDescription: string
}

export const STAGE_DEFINITIONS: Record<ProcessingStage, StageDefinition> = {
  received: {
    label: 'Заявка получена',
    shortDescription: 'Заявка зарегистрирована в системе',
  },
  matching: {
    label: 'Подбираем товары',
    shortDescription: 'Сопоставляем позиции с товарами поставщиков',
  },
  offer_ready: {
    label: 'Предложение готово',
    shortDescription: 'Все позиции подобраны, счёт сформирован',
  },
  in_work: {
    label: 'Заказ в работе',
    shortDescription: 'Оплата получена, идёт комплектация',
  },
}

export type StageViewStatus = 'done' | 'current' | 'upcoming'

export interface StageView extends StageDefinition {
  id: ProcessingStage
  stepNumber: number
  status: StageViewStatus
  isLast: boolean
}

export function getStageIndex(stage: ProcessingStage): number {
  return PROCESSING_STAGE_ORDER.indexOf(stage)
}

export function getNextStage(stage: ProcessingStage): ProcessingStage | null {
  const index = getStageIndex(stage)
  return PROCESSING_STAGE_ORDER[index + 1] ?? null
}

export function buildStageViews(current: ProcessingStage): StageView[] {
  const currentIndex = getStageIndex(current)

  return PROCESSING_STAGE_ORDER.map((id, index) => ({
    id,
    stepNumber: index + 1,
    ...STAGE_DEFINITIONS[id],
    status: index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming',
    isLast: index === PROCESSING_STAGE_ORDER.length - 1,
  }))
}

export function getStageStatus(stage: ProcessingStage, current: ProcessingStage): StageViewStatus {
  const stageIndex = getStageIndex(stage)
  const currentIndex = getStageIndex(current)

  if (stageIndex < currentIndex) return 'done'
  if (stageIndex === currentIndex) return 'current'
  return 'upcoming'
}

export type DemoStateId = 'matching' | 'offer-ready' | 'in-work'

export const DEFAULT_DEMO_STATE: DemoStateId = 'matching'
export const DEMO_STATE_IDS = ['matching', 'offer-ready', 'in-work'] as const satisfies readonly DemoStateId[]

export interface DemoStateDefinition {
  id: DemoStateId
  label: string
  stage: ProcessingStage
  paymentStatus: PaymentStatus
  completePending: boolean
  notice: string
}

export const DEMO_STATE_DEFINITIONS: Record<DemoStateId, DemoStateDefinition> = {
  matching: {
    id: 'matching',
    label: 'Подбираем товары',
    stage: 'matching',
    paymentStatus: 'unpaid',
    completePending: false,
    notice: 'Основной сценарий: данные order.json без изменений — 9 из 10 позиций подобраны, позиция № 10 ожидает подбора.',
  },
  'offer-ready': {
    id: 'offer-ready',
    label: 'Предложение готово',
    stage: 'offer_ready',
    paymentStatus: 'unpaid',
    completePending: true,
    notice: 'Учебный сценарий: позиция № 10 условно подобрана (1 290 ₽ × 4 = 5 160 ₽), чтобы показать готовое предложение и финальный итог.',
  },
  'in-work': {
    id: 'in-work',
    label: 'Заказ в работе',
    stage: 'in_work',
    paymentStatus: 'paid',
    completePending: true,
    notice: 'Учебный сценарий: оплата отмечена как полученная, заказ передан в работу. Реальный платёж не проводится.',
  },
}

export const DEMO_STATES: readonly DemoStateDefinition[] = DEMO_STATE_IDS.map(
  id => DEMO_STATE_DEFINITIONS[id],
)

export const DEMO_SNAPSHOT_DATE = '21 декабря 2026'

export const DEMO_POSITION_10_ID = 10

/**
 * Детерминированное учебное дополнение для демо-сценариев с завершённым подбором.
 * Не применяется в основном состоянии matching и не изменяет order.json.
 */
export const DEMO_POSITION_10_MATCH = {
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  unitPriceKopecks: 129_000,
  lineTotalKopecks: 516_000,
  shippingEta: '2-3 рабочих дня после оплаты',
  status: 'matched',
} as const

export function resolveDemoStateId(value: unknown): DemoStateId {
  const rawValue = Array.isArray(value) ? value[0] : value
  if (
    typeof rawValue === 'string'
    && (DEMO_STATE_IDS as readonly string[]).includes(rawValue)
  ) {
    return rawValue as DemoStateId
  }
  return DEFAULT_DEMO_STATE
}

export interface BuyerActionView {
  required: boolean
  title: string
  text: string
}

export interface Scenario {
  stateId: DemoStateId
  demoState: DemoStateDefinition
  order: OrderData
  payer: OrderData['payer']
  invoice: OrderData['invoice']
  items: OrderItem[]
  matchedItems: OrderItem[]
  pendingItems: OrderItem[]
  totalKopecks: number
  totalFormatted: string
  matchedCount: number
  totalCount: number
  progressText: string
  allMatched: boolean
  isPreliminary: boolean
  isDemoDataAdjusted: boolean
  processingStage: ProcessingStage
  stageLabel: string
  stageIndex: number
  stageCount: number
  stages: StageView[]
  nextStage: ProcessingStage | null
  nextStageLabel: string | null
  paymentStatus: PaymentStatus
  paymentLabel: string
  paymentNote: string
  requiresBuyerAction: boolean
  buyerAction: BuyerActionView
  heroSummary: string
  currentSummary: string
  nextStep: string
  totalTitle: string
  totalCaption: string
  invoiceKindLabel: string
  invoiceNote: string
  demoNotice: string
}

function buildPendingList(pendingItems: readonly OrderItem[]): string {
  return pendingItems
    .map(item => `№ ${item.id} «${item.clientName}»`)
    .join(', ')
}

function buildBuyerAction(
  stage: ProcessingStage,
  paymentStatus: PaymentStatus,
  invoiceNumber: string,
): BuyerActionView {
  if (stage === 'offer_ready' && paymentStatus === 'unpaid') {
    return {
      required: true,
      title: 'Нужно ваше действие',
      text: `Проверьте предложение и оплатите счёт ${invoiceNumber}. В прототипе доступно скачивание учебного PDF — реальная оплата не проводится.`,
    }
  }

  switch (stage) {
    case 'matching':
      return {
        required: false,
        title: 'Действий от вас не требуется',
        text: 'Мы сообщим, когда предложение будет готово. Предварительный счёт уже можно скачать в разделе «Счёт и оплата».',
      }
    case 'offer_ready':
      return {
        required: false,
        title: 'Действий от вас не требуется',
        text: 'Оплата уже получена. Мы передадим заказ в работу и сообщим об отгрузке.',
      }
    case 'in_work':
      return {
        required: false,
        title: 'Действий от вас не требуется',
        text: 'Оплата получена. Следующий шаг — комплектация и отгрузка; сроки указаны в позициях заявки.',
      }
    case 'received':
      return {
        required: false,
        title: 'Действий от вас не требуется',
        text: 'Мы начали обработку заявки и сообщим, когда начнём подбор товаров.',
      }
  }
}

/**
 * Собирает детерминированное представление заявки для выбранного демо-состояния.
 * Основное состояние matching полностью совпадает с order.json.
 */
export function buildScenario(order: OrderData, stateId: DemoStateId = DEFAULT_DEMO_STATE): Scenario {
  const demoState = DEMO_STATE_DEFINITIONS[stateId]

  const items: OrderItem[] = order.items.map((item) => {
    if (
      demoState.completePending
      && item.id === DEMO_POSITION_10_ID
      && item.status === 'pending'
    ) {
      return {
        ...item,
        ...DEMO_POSITION_10_MATCH,
        isDemoAddition: true,
      }
    }

    return { ...item }
  })

  const matchedItems = getMatchedItems(items)
  const pendingItems = getPendingItems(items)
  const matchedCount = matchedItems.length
  const totalCount = items.length
  const totalKopecks = calculateTotalKopecks(items)
  const allMatched = totalCount > 0 && pendingItems.length === 0
  const isPreliminary = !allMatched
  const processingStage = demoState.stage
  const paymentStatus = demoState.paymentStatus
  const nextStage = getNextStage(processingStage)
  const nextStageLabel = nextStage ? STAGE_DEFINITIONS[nextStage].label : null
  const requiresBuyerAction = processingStage === 'offer_ready' && paymentStatus === 'unpaid'
  const progressText = `${matchedCount} из ${totalCount} позиций подобраны`
  const pendingList = buildPendingList(pendingItems)

  let heroSummary: string
  let currentSummary: string
  let nextStep: string
  let paymentNote: string
  let totalCaption: string

  if (processingStage === 'matching') {
    heroSummary = pendingItems.length === 1
      ? `Мы уже подобрали ${matchedCount} из ${totalCount} позиций. Осталась одна позиция — добавим её в предложение и обновим итог.`
      : `Мы уже подобрали ${matchedCount} из ${totalCount} позиций. Завершаем подбор оставшихся позиций и обновим итог.`
    currentSummary = `Подбираем товары поставщиков: подобрано ${matchedCount} из ${totalCount} позиций. Ожидает подбора: ${pendingList}.`
    nextStep = pendingItems.length === 1
      ? 'Завершим подбор оставшейся позиции, зафиксируем итог и выставим счёт.'
      : 'Завершим подбор оставшихся позиций, зафиксируем итог и выставим счёт.'
    paymentNote = 'Оплата ещё не поступала. Статус оплаты отображается отдельно от этапа обработки заявки.'
    totalCaption = pendingItems.length === 1
      ? `Итог предварительный: учтены ${matchedCount} из ${totalCount} позиций. Он изменится после подбора позиции ${pendingList}.`
      : `Итог предварительный: учтены ${matchedCount} из ${totalCount} позиций. Он изменится после подбора оставшихся позиций.`
  }
  else if (processingStage === 'offer_ready') {
    heroSummary = `Все ${totalCount} позиций подобраны. Проверьте предложение и скачайте счёт — итог зафиксирован.`
    currentSummary = `Все ${totalCount} позиций подобраны, предложение и счёт готовы.`
    nextStep = 'После оплаты счёта передадим заказ в работу и начнём комплектацию.'
    paymentNote = 'Счёт выставлен, оплата пока не поступила. Статус оплаты учитывается отдельно от этапа обработки.'
    totalCaption = `Итог финальный: учтены все ${totalCount} подобранных позиций.`
  }
  else if (processingStage === 'in_work') {
    heroSummary = 'Оплата получена, заказ передан в работу. Сроки отгрузки указаны в составе заявки.'
    currentSummary = 'Оплата получена, заказ передан в работу и комплектацию.'
    nextStep = 'Соберём и отгрузим позиции в сроки, указанные в предложении.'
    paymentNote = 'Оплата получена (учебный демо-сценарий). Статус оплаты учитывается отдельно от этапа обработки.'
    totalCaption = `Итог финальный: учтены все ${totalCount} подобранных позиций.`
  }
  else {
    heroSummary = 'Заявка получена и зарегистрирована. Скоро начнём подбор товаров поставщиков.'
    currentSummary = 'Заявка принята и зарегистрирована в учётной системе.'
    nextStep = 'Менеджер начнёт подбор товаров поставщиков по позициям заявки.'
    paymentNote = 'Оплата ещё не поступала. Статус оплаты отображается отдельно от этапа обработки заявки.'
    totalCaption = `Итог предварительный: учтены ${matchedCount} из ${totalCount} позиций.`
  }

  const invoiceNote = isPreliminary
    ? `Документ предварительный: сформирован по ${matchedCount} из ${totalCount} позициям. После подбора оставшейся позиции итог и счёт будут обновлены.`
    : `Документ сформирован по всем ${totalCount} подобранным позициям.`

  return {
    stateId,
    demoState,
    order,
    payer: order.payer,
    invoice: order.invoice,
    items,
    matchedItems,
    pendingItems,
    totalKopecks,
    totalFormatted: formatRub(totalKopecks),
    matchedCount,
    totalCount,
    progressText,
    allMatched,
    isPreliminary,
    isDemoDataAdjusted: items.some(item => item.isDemoAddition === true),
    processingStage,
    stageLabel: STAGE_DEFINITIONS[processingStage].label,
    stageIndex: getStageIndex(processingStage),
    stageCount: PROCESSING_STAGE_ORDER.length,
    stages: buildStageViews(processingStage),
    nextStage,
    nextStageLabel,
    paymentStatus,
    paymentLabel: paymentStatus === 'paid' ? 'Оплачен' : 'Не оплачен',
    paymentNote,
    requiresBuyerAction,
    buyerAction: buildBuyerAction(processingStage, paymentStatus, order.invoice.number),
    heroSummary,
    currentSummary,
    nextStep,
    totalTitle: isPreliminary ? 'Предварительный итог' : 'Итог предложения',
    totalCaption,
    invoiceKindLabel: isPreliminary ? 'Предварительный' : 'Итоговый',
    invoiceNote,
    demoNotice: demoState.notice,
  }
}
