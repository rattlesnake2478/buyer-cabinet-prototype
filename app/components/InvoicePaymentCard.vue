<script setup lang="ts">
import type { Scenario } from '~/domain/status'

defineProps<{
  scenario: Scenario
}>()
</script>

<template>
  <section class="card invoice-card" aria-labelledby="invoice-heading" data-testid="invoice-card">
    <p class="eyebrow">Документы и оплата</p>
    <h2 id="invoice-heading" class="card-title">Счёт и оплата</h2>

    <div class="payment-box" :class="scenario.paymentStatus === 'paid' ? 'is-paid' : 'is-unpaid'">
      <div class="payment-row">
        <span class="payment-label">Статус оплаты</span>
        <span class="payment-pill" :class="scenario.paymentStatus === 'paid' ? 'is-paid' : 'is-unpaid'">
          <span class="payment-dot" aria-hidden="true" />
          <span data-testid="payment-status">{{ scenario.paymentLabel }}</span>
        </span>
      </div>
      <p class="payment-note" data-testid="payment-note">{{ scenario.paymentNote }}</p>
    </div>

    <hr class="card-divider">

    <div class="invoice-head">
      <div>
        <p class="invoice-caption">Счёт на оплату</p>
        <p class="invoice-number" data-testid="invoice-number">Счёт № {{ scenario.invoice.number }}</p>
      </div>
      <span class="chip" :class="scenario.isPreliminary ? 'chip-amber' : 'chip-accent'" data-testid="invoice-kind">
        {{ scenario.invoiceKindLabel }}
      </span>
    </div>

    <p class="training-note" data-testid="invoice-training-note">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3 3.8 18h16.4L12 3Z" />
        <path d="M12 9.5v4" />
        <path d="M12 16.2h.01" />
      </svg>
      <span>Учебный счёт · не для оплаты</span>
    </p>

    <p class="invoice-note">{{ scenario.invoiceNote }}</p>

    <a
      class="btn btn-primary btn-block"
      :href="scenario.invoice.url"
      :download="scenario.invoice.filename"
      data-testid="download-invoice"
      :aria-label="`Скачать учебный счёт ${scenario.invoice.number} в PDF`"
    >
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v12" />
        <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
        <path d="M4.5 19.5h15" />
      </svg>
      Скачать счёт PDF
    </a>

    <p class="file-meta">
      <span>PDF</span>
      <span aria-hidden="true">·</span>
      <span>1 страница</span>
      <span aria-hidden="true">·</span>
      <span>78 КБ</span>
    </p>
  </section>
</template>

<style scoped>
.invoice-card {
  padding: 22px;
}

.card-title {
  margin-top: 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.payment-box {
  margin-top: 16px;
  padding: 14px;
  border-radius: 14px;
}

.payment-box.is-unpaid {
  background: var(--amber-bg);
  border: 1px solid var(--amber-line);
}

.payment-box.is-paid {
  background: var(--green-bg);
  border: 1px solid var(--green-line);
}

.payment-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.payment-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.payment-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 750;
  line-height: 1.25;
  background: rgba(255, 255, 255, 0.72);
}

.payment-pill.is-unpaid {
  color: var(--amber);
  border: 1px solid var(--amber-line);
}

.payment-pill.is-paid {
  color: var(--green);
  border: 1px solid var(--green-line);
}

.payment-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.payment-note {
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.card-divider {
  margin: 18px 0;
  border: 0;
  border-top: 1px solid var(--line);
}

.invoice-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
}

.invoice-head .chip {
  padding-inline: 9px;
}

.invoice-caption {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--muted);
}

.invoice-number {
  margin-top: 3px;
  font-size: 15.5px;
  font-weight: 750;
  line-height: 1.3;
  color: var(--ink);
  white-space: nowrap;
}

.training-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--amber-bg);
  border: 1px solid var(--amber-line);
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--amber);
}

.training-note svg {
  flex: none;
  margin-top: 1px;
}

.invoice-note {
  margin: 10px 0 14px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--muted);
}

.file-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 9px;
  font-size: 11.5px;
  color: var(--muted);
}
</style>
