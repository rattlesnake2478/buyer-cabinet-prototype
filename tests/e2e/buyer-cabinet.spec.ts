import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const NBSP = '\u00A0'

function normalizeSpaces(value: string | null): string {
  return (value ?? '').replace(/\s+/g, ' ').trim()
}

function collectPageErrors(page: Page): string[] {
  const errors: string[] = []

  page.on('pageerror', (error) => {
    errors.push(`pageerror: ${error.message}`)
  })
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(`console.error: ${message.text()}`)
    }
  })
  page.on('requestfailed', (request) => {
    errors.push(`requestfailed: ${request.url()} — ${request.failure()?.errorText ?? 'unknown error'}`)
  })

  return errors
}

test.describe('Кабинет покупателя — заявка № 853933', () => {
  test('основной сценарий: реквизиты, 10 позиций, pending, итог 131 786 ₽ и учебный счёт', async ({ page }) => {
    const errors = collectPageErrors(page)
    await page.goto('/')

    await expect(page).toHaveTitle(/Заявка № 853933/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Заявка № 853933')
    await expect(page.getByTestId('order-status')).toHaveText('Подбираем товары')
    await expect(page.getByText('Актуально на 21 декабря 2026')).toBeVisible()

    // Шапка: номер, статус, дата, главное действие.
    await expect(page.getByTestId('download-invoice-hero')).toHaveAttribute('download', 'invoice-demo.pdf')
    await expect(page.getByTestId('download-invoice-hero')).toHaveAttribute('href', '/materials/invoice-demo.pdf')

    // Реквизиты покупателя и явная пометка об учебных данных.
    const payer = page.getByTestId('payer-card')
    await expect(payer).toContainText('Учебные реквизиты')
    await expect(page.getByTestId('payer-name')).toHaveText('ООО Учебный покупатель')
    await expect(page.getByTestId('payer-inn')).toHaveText('0000000000')
    await expect(page.getByTestId('payer-kpp')).toHaveText('000000000')
    await expect(payer).toContainText('Учебный адрес, дом 0')
    await expect(payer).toContainText('buyer@example.com')
    await expect(page.getByTestId('payer-note')).toContainText('Вымышленные учебные реквизиты')

    // Блок статуса: текущий этап, пройденные этапы, следующий шаг, отсутствие действия.
    await expect(page.getByTestId('stage-counter')).toHaveText(/Этап 2 из 4/)
    await expect(page.getByTestId('stage-received')).toHaveAttribute('data-stage-status', 'done')
    await expect(page.getByTestId('stage-matching')).toHaveAttribute('data-stage-status', 'current')
    await expect(page.getByTestId('stage-offer_ready')).toHaveAttribute('data-stage-status', 'upcoming')
    await expect(page.getByTestId('stage-in_work')).toHaveAttribute('data-stage-status', 'upcoming')
    await expect(page.getByTestId('current-summary')).toContainText('9 из 10 позиций')
    await expect(page.getByTestId('next-step')).toContainText('Завершим подбор')
    await expect(page.getByTestId('buyer-action')).toHaveAttribute('data-required', 'false')
    await expect(page.getByTestId('buyer-action-title')).toHaveText('Действий от вас не требуется')

    // 10 позиций: 9 matched + 1 pending.
    const rows = page.getByTestId('position-row')
    await expect(rows).toHaveCount(10)
    await expect(page.locator('[data-testid="position-row"][data-status="matched"]')).toHaveCount(9)
    await expect(page.locator('[data-testid="position-row"][data-status="pending"]')).toHaveCount(1)
    await expect(page.getByTestId('positions-count')).toHaveText('10 позиций')

    // Первая позиция: исходное и предложенное наименования рядом, артикул, количество, цены, срок.
    const firstRow = page.locator('[data-testid="position-row"][data-position-id="1"]')
    await expect(firstRow).toContainText('Труба НПВХ для наружной канализации SN4 Ду110, 3 м')
    await expect(firstRow).toContainText('Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм')
    await expect(firstRow).toContainText('DEMO-001')
    await expect(firstRow).toContainText('8 шт.')
    await expect(firstRow).toContainText('2 038 ₽')
    await expect(firstRow).toContainText('16 304 ₽')
    await expect(firstRow).toContainText('2-3 рабочих дня после оплаты')
    await expect(firstRow.locator('.supplier-name')).toBeVisible()
    await expect(firstRow.locator('.supplier-name')).toHaveCSS('white-space', 'normal')

    // Pending-позиция № 10: ожидает подбора, без цены и суммы, не выглядит бесплатной или ошибкой.
    const pendingRow = page.locator('[data-testid="position-row"][data-status="pending"]')
    await expect(pendingRow).toHaveAttribute('data-position-id', '10')
    await expect(pendingRow).toContainText('Тройник DN160/110 45°')
    await expect(pendingRow).toContainText('4 шт.')
    await expect(pendingRow).toContainText('Ожидает подбора')
    await expect(pendingRow).toContainText('не входит в итог')
    await expect(pendingRow.locator('.col-price')).toHaveText('—')
    await expect(pendingRow.locator('.col-sum')).toContainText('—')
    await expect(pendingRow.locator('.col-sum')).not.toContainText('0')
    expect(normalizeSpaces(await pendingRow.textContent())).not.toMatch(/(^|\D)0\s*₽/)
    expect(normalizeSpaces(await pendingRow.textContent())).not.toContain('Ошибка')

    // Итог и пояснение о предварительности.
    await expect(page.getByTestId('total-title')).toHaveText('Предварительный итог')
    await expect(page.getByTestId('order-total')).toHaveText(`131${NBSP}786${NBSP}₽`)
    await expect(page.getByTestId('progress-text')).toHaveText('9 из 10 позиций подобраны')
    await expect(page.getByTestId('total-caption')).toContainText('Итог предварительный')
    await expect(page.getByTestId('total-caption')).toContainText('учтены 9 из 10 позиций')
    await expect(page.getByTestId('total-caption')).toContainText('изменится после подбора')
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '9')
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '10')

    // Счёт и оплата: отдельный статус оплаты, учебный счёт, рабочая ссылка PDF.
    await expect(page.getByTestId('invoice-number')).toHaveText('Счёт № DEMO-853933')
    await expect(page.getByTestId('invoice-training-note')).toContainText('Учебный счёт · не для оплаты')
    await expect(page.getByTestId('invoice-kind')).toHaveText('Предварительный')
    await expect(page.getByTestId('payment-status')).toHaveText('Не оплачен')
    await expect(page.getByTestId('invoice-card')).toContainText('Статус оплаты')
    await expect(page.getByTestId('status-panel')).not.toContainText('Статус оплаты')
    const downloadLink = page.getByTestId('download-invoice')
    await expect(downloadLink).toHaveAttribute('href', '/materials/invoice-demo.pdf')
    await expect(downloadLink).toHaveAttribute('download', 'invoice-demo.pdf')

    expect(errors).toEqual([])
  })

  test('демо-состояния переключаются через URL и честно меняют статусы, позиции и итог', async ({ page }) => {
    const errors = collectPageErrors(page)
    await page.goto('/')

    // matching -> offer-ready
    await page.getByTestId('demo-state-offer-ready').click()
    await expect(page).toHaveURL(/\/\?state=offer-ready$/)
    await expect(page.getByTestId('order-status')).toHaveText('Предложение готово')
    await expect(page.getByTestId('stage-counter')).toHaveText('Этап 3 из 4')
    await expect(page.getByTestId('stage-matching')).toHaveAttribute('data-stage-status', 'done')
    await expect(page.getByTestId('stage-offer_ready')).toHaveAttribute('data-stage-status', 'current')
    await expect(page.locator('[data-testid="position-row"][data-status="matched"]')).toHaveCount(10)
    await expect(page.locator('[data-testid="position-row"][data-status="pending"]')).toHaveCount(0)
    await expect(page.getByTestId('order-total')).toHaveText(`136${NBSP}946${NBSP}₽`)
    await expect(page.getByTestId('total-title')).toHaveText('Итог предложения')
    await expect(page.getByTestId('progress-text')).toHaveText('10 из 10 позиций подобраны')
    await expect(page.getByTestId('total-caption')).toContainText('Итог финальный')
    await expect(page.getByTestId('payment-status')).toHaveText('Не оплачен')
    await expect(page.getByTestId('buyer-action')).toHaveAttribute('data-required', 'true')
    await expect(page.getByTestId('buyer-action-title')).toHaveText('Нужно ваше действие')
    await expect(page.getByTestId('buyer-action')).toContainText('DEMO-853933')
    await expect(page.getByTestId('invoice-kind')).toHaveText('Итоговый')
    await expect(page.getByTestId('demo-notice')).toContainText('Учебный сценарий')
    const addedRow = page.locator('[data-testid="position-row"][data-position-id="10"]')
    await expect(addedRow).toContainText('Тройник ПВХ для наружной канализации DN160/110, 45°')
    await expect(addedRow).toContainText('DEMO-010')
    await expect(addedRow).toContainText('1 290 ₽')
    await expect(addedRow).toContainText('5 160 ₽')
    await expect(addedRow).toContainText('демо-подбор')

    // offer-ready -> in-work
    await page.getByTestId('demo-state-in-work').click()
    await expect(page).toHaveURL(/\/\?state=in-work$/)
    await expect(page.getByTestId('order-status')).toHaveText('Заказ в работе')
    await expect(page.getByTestId('stage-counter')).toHaveText('Этап 4 из 4')
    await expect(page.getByTestId('stage-in_work')).toHaveAttribute('data-stage-status', 'current')
    await expect(page.getByTestId('payment-status')).toHaveText('Оплачен')
    await expect(page.getByTestId('buyer-action')).toHaveAttribute('data-required', 'false')
    await expect(page.getByTestId('buyer-action-title')).toHaveText('Действий от вас не требуется')
    await expect(page.getByTestId('order-total')).toHaveText(`136${NBSP}946${NBSP}₽`)
    await expect(page.getByTestId('demo-notice')).toContainText('оплата отмечена как полученная')

    // Прямой URL и перезагрузка сохраняют состояние.
    await page.reload()
    await expect(page.getByTestId('order-status')).toHaveText('Заказ в работе')
    await expect(page.getByTestId('payment-status')).toHaveText('Оплачен')

    // Неизвестный state безопасно возвращает основной сценарий.
    await page.goto('/?state=unknown')
    await expect(page.getByTestId('order-status')).toHaveText('Подбираем товары')
    await expect(page.locator('[data-testid="position-row"][data-status="matched"]')).toHaveCount(9)
    await expect(page.getByTestId('order-total')).toHaveText(`131${NBSP}786${NBSP}₽`)
    await expect(page.getByTestId('demo-state-matching')).toHaveAttribute('aria-current', 'page')

    // Прямой URL offer-ready работает после холодной загрузки.
    await page.goto('/?state=offer-ready')
    await expect(page.getByTestId('order-status')).toHaveText('Предложение готово')
    await expect(page.getByTestId('order-total')).toHaveText(`136${NBSP}946${NBSP}₽`)

    expect(errors).toEqual([])
  })

  test('PDF-счёт реально скачивается из шапки и из карточки счёта', async ({ page }, testInfo) => {
    const errors = collectPageErrors(page)
    await page.goto('/')

    const response = await page.request.get('/materials/invoice-demo.pdf')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/pdf')
    const remoteBody = await response.body()
    expect(remoteBody.length).toBeGreaterThan(50_000)
    expect(remoteBody.subarray(0, 5).toString()).toBe('%PDF-')

    for (const testId of ['download-invoice', 'download-invoice-hero'] as const) {
      const downloadPromise = page.waitForEvent('download')
      await page.getByTestId(testId).click()
      const download = await downloadPromise

      expect(download.suggestedFilename()).toBe('invoice-demo.pdf')
      const target = testInfo.outputPath(`${testId}.pdf`)
      await download.saveAs(target)
      expect(existsSync(target)).toBe(true)

      const file = await readFile(target)
      expect(file.length).toBe(remoteBody.length)
      expect(file.subarray(0, 5).toString()).toBe('%PDF-')
    }

    expect(errors).toEqual([])
  })

  test('клавиатурная доступность: skip-link, видимый фокус и активация демо-вкладки', async ({ page }) => {
    const errors = collectPageErrors(page)
    await page.goto('/')

    await page.keyboard.press('Tab')
    const skipLink = page.locator('.skip-link')
    await expect(skipLink).toBeFocused()
    await expect(skipLink).toBeInViewport()

    await page.keyboard.press('Tab')
    const heroDownload = page.getByTestId('download-invoice-hero')
    await expect(heroDownload).toBeFocused()
    const outline = await heroDownload.evaluate((element) => {
      const style = getComputedStyle(element)
      return { style: style.outlineStyle, width: style.outlineWidth }
    })
    expect(outline.style).toBe('solid')
    expect(parseFloat(outline.width)).toBeGreaterThanOrEqual(2)

    // Активация переключателя состояния с клавиатуры.
    const offerTab = page.getByTestId('demo-state-offer-ready')
    await offerTab.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/state=offer-ready/)
    await expect(page.getByTestId('order-status')).toHaveText('Предложение готово')

    // Skip-link переводит фокус к основному содержимому.
    await page.goto('/')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(page.locator('#main-content')).toBeFocused()

    expect(errors).toEqual([])
  })
})

const viewports = [
  { name: 'mobile 360', width: 360, height: 800 },
  { name: 'tablet 768', width: 768, height: 1024 },
  { name: 'desktop 1440', width: 1440, height: 900 },
] as const

for (const viewport of viewports) {
  test(`адаптивность ${viewport.name}: нет горизонтального скролла, длинные названия читаемы`, async ({ page }) => {
    const errors = collectPageErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByTestId('download-invoice-hero')).toBeVisible()
    await expect(page.getByTestId('position-row')).toHaveCount(10)
    await expect(page.getByTestId('order-total')).toBeVisible()

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1)

    // Длинные наименования не обрезаны многоточием и переносятся, а не выходят за экран.
    const nameIssues = await page.evaluate(() => {
      const issues: string[] = []
      const elements = document.querySelectorAll<HTMLElement>('.client-name, .supplier-name, .pending-text')
      elements.forEach((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        if (style.textOverflow === 'ellipsis') issues.push(`ellipsis: ${element.textContent}`)
        if (style.overflow === 'hidden' && element.scrollWidth > element.clientWidth + 1) {
          issues.push(`clipped: ${element.textContent}`)
        }
        if (rect.right > window.innerWidth + 1 || rect.left < -1) {
          issues.push(`outside viewport: ${element.textContent}`)
        }
      })
      return issues
    })
    expect(nameIssues).toEqual([])

    // Ключевые интерактивные элементы не меньше комфортной высоты и не выходят за экран.
    const downloadBox = await page.getByTestId('download-invoice-hero').boundingBox()
    expect(downloadBox).not.toBeNull()
    expect(downloadBox!.height).toBeGreaterThanOrEqual(44)
    expect(downloadBox!.x).toBeGreaterThanOrEqual(0)
    expect(downloadBox!.x + downloadBox!.width).toBeLessThanOrEqual(viewport.width + 1)

    expect(errors).toEqual([])
  })
}
