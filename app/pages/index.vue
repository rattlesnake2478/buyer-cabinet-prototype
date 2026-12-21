<script setup lang="ts">
import { DEMO_SNAPSHOT_DATE, DEMO_STATES } from '~/domain/status'

const { stateId, scenario } = useOrderScenario()

const order = computed(() => scenario.value.order)
const paymentFact = computed(() => scenario.value.paymentStatus === 'paid' ? 'Оплачена' : 'Не оплачена')

useHead({
  title: computed(() => `Заявка № ${order.value.number} — ${scenario.value.stageLabel}`),
})
</script>

<template>
  <div id="top" class="page-shell">
    <a class="skip-link" href="#main-content">Перейти к содержанию</a>

    <SiteHeader />

    <main id="main-content" class="container main-content" tabindex="-1">
      <section class="card hero" aria-labelledby="order-title">
        <nav class="breadcrumbs-wrap" aria-label="Навигационная цепочка">
          <ol class="breadcrumbs">
            <li>Кабинет покупателя</li>
            <li aria-current="page">
              Заявка № {{ order.number }}
            </li>
          </ol>
        </nav>

        <div class="hero-grid">
          <div class="hero-copy">
            <p class="eyebrow">Заявка на подбор товаров</p>
            <h1 id="order-title" class="hero-title" data-testid="order-title">
              Заявка № {{ order.number }}
            </h1>
            <div class="hero-meta">
              <span class="status-pill" data-testid="order-status">
                <span class="status-dot" aria-hidden="true" />
                {{ scenario.stageLabel }}
              </span>
              <span class="meta-item">
                <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="4.5" width="14" height="12" rx="2.5" />
                  <path d="M3 8.3h14M7 2.8v3.2M13 2.8v3.2" />
                </svg>
                Актуально на {{ DEMO_SNAPSHOT_DATE }}
              </span>
              <span class="meta-item">
                <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M10 2.8 3.5 15.5h13L10 2.8Z" />
                  <path d="M10 8v3.2M10 13.4h.01" />
                </svg>
                Учебная заявка
              </span>
            </div>
            <p class="hero-lead" data-testid="hero-summary">
              {{ scenario.heroSummary }}
            </p>
          </div>

          <div class="hero-action">
            <a
              class="btn btn-primary btn-lg"
              :href="scenario.invoice.url"
              :download="scenario.invoice.filename"
              data-testid="download-invoice-hero"
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3v12" />
                <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
                <path d="M4.5 19.5h15" />
              </svg>
              Скачать счёт PDF
            </a>
            <p class="hero-action-note">
              Счёт № {{ scenario.invoice.number }} · учебный, не для оплаты
            </p>
          </div>
        </div>

        <dl class="hero-facts">
          <div class="hero-fact">
            <dt>Позиции</dt>
            <dd class="tabular">{{ scenario.matchedCount }} из {{ scenario.totalCount }} подобраны</dd>
          </div>
          <div class="hero-fact">
            <dt>{{ scenario.isPreliminary ? 'Предварительный итог' : 'Итог предложения' }}</dt>
            <dd class="tabular">{{ scenario.totalFormatted }}</dd>
          </div>
          <div class="hero-fact">
            <dt>Оплата</dt>
            <dd>
              <span class="fact-payment" :class="scenario.paymentStatus === 'paid' ? 'is-paid' : 'is-unpaid'">
                <span class="fact-dot" aria-hidden="true" />
                {{ paymentFact }}
              </span>
            </dd>
          </div>
          <div class="hero-fact">
            <dt>Документ</dt>
            <dd class="tabular">{{ scenario.invoice.number }}</dd>
          </div>
        </dl>
      </section>

      <DemoSwitcher
        :current="stateId"
        :states="DEMO_STATES"
        :notice="scenario.demoNotice"
      />

      <OrderStatusPanel :scenario="scenario" />

      <div class="content-grid">
        <div class="content-main">
          <PositionsTable :items="scenario.items" />
          <OrderTotalCard :scenario="scenario" />
        </div>

        <aside class="content-aside" aria-label="Счёт, оплата и реквизиты">
          <InvoicePaymentCard :scenario="scenario" />
          <PayerDetailsCard :payer="scenario.payer" />
        </aside>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>

<style scoped>
.page-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding-top: 24px;
  padding-bottom: 8px;
}

.main-content:focus {
  outline: none;
}

.hero {
  position: relative;
  padding: 28px 30px 24px;
  overflow: hidden;
  background:
    radial-gradient(circle at 96% 0%, rgba(95, 194, 181, 0.16), transparent 32%),
    linear-gradient(140deg, #ffffff 0%, #f5faf9 100%);
}

.breadcrumbs-wrap {
  margin-bottom: 18px;
}

.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--muted);
}

.breadcrumbs li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.breadcrumbs li:not(:last-child)::after {
  content: "/";
  color: var(--line-strong);
}

.breadcrumbs li[aria-current="page"] {
  color: var(--ink-soft);
  font-weight: 600;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: 24px;
}

.hero-copy {
  min-width: 0;
}

.hero-title {
  margin-top: 5px;
  font-size: clamp(30px, 4vw, 42px);
  font-weight: 750;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: var(--ink);
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  margin-top: 14px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 30px;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--accent);
  color: #ffffff;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.25;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--highlight);
  box-shadow: 0 0 0 3px rgba(95, 194, 181, 0.22);
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--muted);
}

.meta-item svg {
  flex: none;
}

.hero-lead {
  max-width: 620px;
  margin-top: 14px;
  font-size: 15.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.hero-action {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  padding-bottom: 2px;
}

.hero-action-note {
  font-size: 11.5px;
  line-height: 1.4;
  text-align: right;
  white-space: nowrap;
  color: var(--muted);
}

.hero-facts {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px 24px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}

.hero-fact {
  min-width: 0;
}

.hero-fact dt {
  margin-bottom: 4px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.hero-fact dd {
  font-size: 14.5px;
  font-weight: 650;
  line-height: 1.35;
  color: var(--ink);
  overflow-wrap: anywhere;
}

.fact-payment {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.fact-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}

.fact-payment.is-unpaid {
  color: var(--amber);
}

.fact-payment.is-paid {
  color: var(--green);
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  grid-template-areas: "main aside";
  align-items: start;
  gap: 20px;
  margin-top: 20px;
}

.content-main {
  grid-area: main;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.content-aside {
  grid-area: aside;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

@media (min-width: 981px) {
  .content-aside {
    position: sticky;
    top: 20px;
  }
}

@media (max-width: 980px) {
  .content-grid {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "aside"
      "main";
  }

  .content-aside {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
}

@media (max-width: 820px) {
  .hero {
    padding: 20px 16px 18px;
  }

  .breadcrumbs-wrap {
    margin-bottom: 14px;
  }

  .hero-grid {
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
    gap: 18px;
  }

  .hero-action {
    align-items: stretch;
  }

  .hero-action .btn {
    width: 100%;
  }

  .hero-action-note {
    text-align: center;
    white-space: normal;
  }

  .hero-facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 16px;
    margin-top: 20px;
    padding-top: 16px;
  }
}

@media (max-width: 640px) {
  .main-content {
    padding-top: 16px;
  }

  .hero-lead {
    font-size: 14.5px;
  }

  .content-grid {
    margin-top: 16px;
    gap: 16px;
  }

  .content-main,
  .content-aside {
    gap: 16px;
  }

  .content-aside {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
