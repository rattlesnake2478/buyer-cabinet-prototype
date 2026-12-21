import { describe, expect, it } from 'vitest'
import { baseOrder } from '../../app/data/order'
import {
  buildScenario,
  buildStageViews,
  DEMO_POSITION_10_MATCH,
  DEMO_STATE_DEFINITIONS,
  DEMO_STATE_IDS,
  DEMO_STATES,
  getNextStage,
  getStageIndex,
  getStageStatus,
  PROCESSING_STAGE_ORDER,
  resolveDemoStateId,
  STAGE_DEFINITIONS,
} from '../../app/domain/status'

const NBSP = '\u00A0'

describe('система статусов обработки', () => {
  it('задаёт цепочку из четырёх этапов в понятном порядке', () => {
    expect(PROCESSING_STAGE_ORDER).toEqual(['received', 'matching', 'offer_ready', 'in_work'])
    expect(STAGE_DEFINITIONS.received.label).toBe('Заявка получена')
    expect(STAGE_DEFINITIONS.matching.label).toBe('Подбираем товары')
    expect(STAGE_DEFINITIONS.offer_ready.label).toBe('Предложение готово')
    expect(STAGE_DEFINITIONS.in_work.label).toBe('Заказ в работе')
  })

  it('описывает допустимые переходы между этапами', () => {
    expect(getNextStage('received')).toBe('matching')
    expect(getNextStage('matching')).toBe('offer_ready')
    expect(getNextStage('offer_ready')).toBe('in_work')
    expect(getNextStage('in_work')).toBeNull()
    expect(getStageIndex('matching')).toBe(1)
    expect(getStageIndex('in_work')).toBe(3)
  })

  it('размечает пройденные, текущий и будущие этапы', () => {
    const stages = buildStageViews('matching')

    expect(stages.map(stage => stage.id)).toEqual(['received', 'matching', 'offer_ready', 'in_work'])
    expect(stages.map(stage => stage.status)).toEqual(['done', 'current', 'upcoming', 'upcoming'])
    expect(stages.map(stage => stage.stepNumber)).toEqual([1, 2, 3, 4])
    expect(stages[3]!.isLast).toBe(true)
    expect(getStageStatus('received', 'offer_ready')).toBe('done')
    expect(getStageStatus('offer_ready', 'offer_ready')).toBe('current')
    expect(getStageStatus('in_work', 'offer_ready')).toBe('upcoming')
  })
})

describe('демо-состояния и URL-параметр', () => {
  it('по умолчанию и при неизвестном значении открывает основной сценарий matching', () => {
    expect(resolveDemoStateId(undefined)).toBe('matching')
    expect(resolveDemoStateId(null)).toBe('matching')
    expect(resolveDemoStateId('')).toBe('matching')
    expect(resolveDemoStateId('unknown')).toBe('matching')
    expect(resolveDemoStateId(['unknown', 'in-work'])).toBe('matching')
    expect(resolveDemoStateId('toString')).toBe('matching')
  })

  it('распознаёт все документированные состояния, включая массив query-значений', () => {
    expect(resolveDemoStateId('matching')).toBe('matching')
    expect(resolveDemoStateId('offer-ready')).toBe('offer-ready')
    expect(resolveDemoStateId('in-work')).toBe('in-work')
    expect(resolveDemoStateId(['offer-ready'])).toBe('offer-ready')
    expect(DEMO_STATES.map(state => state.id)).toEqual([...DEMO_STATE_IDS])
  })

  it('не смешивает обработку и оплату: offer_ready остаётся неоплаченным', () => {
    expect(DEMO_STATE_DEFINITIONS['matching']).toMatchObject({
      stage: 'matching',
      paymentStatus: 'unpaid',
      completePending: false,
    })
    expect(DEMO_STATE_DEFINITIONS['offer-ready']).toMatchObject({
      stage: 'offer_ready',
      paymentStatus: 'unpaid',
      completePending: true,
    })
    expect(DEMO_STATE_DEFINITIONS['in-work']).toMatchObject({
      stage: 'in_work',
      paymentStatus: 'paid',
      completePending: true,
    })
  })
})

describe('сценарий matching: основной сценарий по order.json', () => {
  const scenario = buildScenario(baseOrder, 'matching')

  it('показывает 9 из 10 позиций и предварительный итог 131 786 ₽', () => {
    expect(scenario.matchedCount).toBe(9)
    expect(scenario.pendingItems).toHaveLength(1)
    expect(scenario.totalCount).toBe(10)
    expect(scenario.totalKopecks).toBe(13_178_600)
    expect(scenario.totalFormatted).toBe(`131${NBSP}786${NBSP}₽`)
    expect(scenario.isPreliminary).toBe(true)
    expect(scenario.allMatched).toBe(false)
    expect(scenario.progressText).toBe('9 из 10 позиций подобраны')
  })

  it('оставляет позицию № 10 без цены и суммы и не добавляет демо-товар', () => {
    const pending = scenario.items.find(item => item.id === 10)!

    expect(pending.status).toBe('pending')
    expect(pending.unitPriceKopecks).toBeNull()
    expect(pending.lineTotalKopecks).toBeNull()
    expect(pending.supplierName).toBeNull()
    expect(pending.isDemoAddition).toBeUndefined()
    expect(scenario.isDemoDataAdjusted).toBe(false)
  })

  it('находится на этапе подбора, не требует действий и не меняет оплату', () => {
    expect(scenario.processingStage).toBe('matching')
    expect(scenario.stageLabel).toBe('Подбираем товары')
    expect(scenario.stageIndex).toBe(1)
    expect(scenario.stages.map(stage => stage.status)).toEqual(['done', 'current', 'upcoming', 'upcoming'])
    expect(scenario.nextStage).toBe('offer_ready')
    expect(scenario.nextStageLabel).toBe('Предложение готово')
    expect(scenario.paymentStatus).toBe('unpaid')
    expect(scenario.paymentLabel).toBe('Не оплачен')
    expect(scenario.requiresBuyerAction).toBe(false)
    expect(scenario.buyerAction.title).toBe('Действий от вас не требуется')
  })

  it('объясняет предварительность итога и статус предварительного счёта', () => {
    expect(scenario.totalTitle).toBe('Предварительный итог')
    expect(scenario.totalCaption).toContain('Итог предварительный')
    expect(scenario.totalCaption).toContain('9 из 10 позиций')
    expect(scenario.totalCaption).toContain('№ 10 «Тройник DN160/110 45°»')
    expect(scenario.totalCaption).toContain('изменится после подбора')
    expect(scenario.invoiceKindLabel).toBe('Предварительный')
    expect(scenario.invoiceNote).toContain('предварительный')
    expect(scenario.invoiceNote).toContain('9 из 10')
    expect(scenario.invoice.url).toBe('/materials/invoice-demo.pdf')
    expect(scenario.invoice.number).toBe('DEMO-853933')
  })
})

describe('сценарий offer-ready: все позиции подобраны, оплата ещё не поступила', () => {
  const scenario = buildScenario(baseOrder, 'offer-ready')

  it('добавляет позицию № 10 детерминированно и считает финальный итог 136 946 ₽', () => {
    const item10 = scenario.items.find(item => item.id === 10)!

    expect(item10).toMatchObject({
      status: 'matched',
      supplierSku: DEMO_POSITION_10_MATCH.supplierSku,
      unitPriceKopecks: 129_000,
      lineTotalKopecks: 516_000,
      quantity: 4,
      isDemoAddition: true,
    })
    expect(scenario.matchedCount).toBe(10)
    expect(scenario.pendingItems).toHaveLength(0)
    expect(scenario.allMatched).toBe(true)
    expect(scenario.isPreliminary).toBe(false)
    expect(scenario.totalKopecks).toBe(13_694_600)
    expect(scenario.totalFormatted).toBe(`136${NBSP}946${NBSP}₽`)
    expect(scenario.isDemoDataAdjusted).toBe(true)
    expect(scenario.progressText).toBe('10 из 10 позиций подобраны')
  })

  it('показывает этап «Предложение готово», требует действие и оставляет оплату неоплаченной', () => {
    expect(scenario.processingStage).toBe('offer_ready')
    expect(scenario.stageLabel).toBe('Предложение готово')
    expect(scenario.stageIndex).toBe(2)
    expect(scenario.stages.map(stage => stage.status)).toEqual(['done', 'done', 'current', 'upcoming'])
    expect(scenario.nextStage).toBe('in_work')
    expect(scenario.paymentStatus).toBe('unpaid')
    expect(scenario.paymentLabel).toBe('Не оплачен')
    expect(scenario.requiresBuyerAction).toBe(true)
    expect(scenario.buyerAction.title).toBe('Нужно ваше действие')
    expect(scenario.buyerAction.text).toContain('DEMO-853933')
    expect(scenario.totalTitle).toBe('Итог предложения')
    expect(scenario.totalCaption).toContain('Итог финальный')
    expect(scenario.invoiceKindLabel).toBe('Итоговый')
  })
})

describe('сценарий in-work: оплата получена, заказ в работе', () => {
  const scenario = buildScenario(baseOrder, 'in-work')

  it('показывает оплаченный статус отдельно от этапа обработки', () => {
    expect(scenario.processingStage).toBe('in_work')
    expect(scenario.stageLabel).toBe('Заказ в работе')
    expect(scenario.stageIndex).toBe(3)
    expect(scenario.stages.map(stage => stage.status)).toEqual(['done', 'done', 'done', 'current'])
    expect(scenario.nextStage).toBeNull()
    expect(scenario.nextStageLabel).toBeNull()
    expect(scenario.paymentStatus).toBe('paid')
    expect(scenario.paymentLabel).toBe('Оплачен')
    expect(scenario.requiresBuyerAction).toBe(false)
    expect(scenario.buyerAction.title).toBe('Действий от вас не требуется')
  })

  it('сохраняет все 10 подобранных позиций и итог 136 946 ₽', () => {
    expect(scenario.matchedCount).toBe(10)
    expect(scenario.pendingItems).toHaveLength(0)
    expect(scenario.totalKopecks).toBe(13_694_600)
    expect(scenario.totalFormatted).toBe(`136${NBSP}946${NBSP}₽`)
    expect(scenario.allMatched).toBe(true)
    expect(scenario.isPreliminary).toBe(false)
  })
})

describe('детерминированность и неизменность исходных данных', () => {
  it('повторная сборка сценария даёт одинаковый результат', () => {
    expect(buildScenario(baseOrder, 'offer-ready')).toEqual(buildScenario(baseOrder, 'offer-ready'))
    expect(buildScenario(baseOrder, 'matching')).toEqual(buildScenario(baseOrder, 'matching'))
  })

  it('демо-сценарии не мутируют baseOrder', () => {
    buildScenario(baseOrder, 'offer-ready')
    buildScenario(baseOrder, 'in-work')

    expect(baseOrder.processedCount).toBe(9)
    expect(baseOrder.totalKopecks).toBe(13_178_600)
    expect(baseOrder.items.find(item => item.id === 10)?.status).toBe('pending')
    expect(baseOrder.items.find(item => item.id === 10)?.unitPriceKopecks).toBeNull()
  })
})
