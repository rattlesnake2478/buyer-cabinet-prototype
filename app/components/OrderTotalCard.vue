<script setup lang="ts">
import type { Scenario } from '~/domain/status'

const props = defineProps<{
  scenario: Scenario
}>()

const progressPercent = computed(() => {
  if (props.scenario.totalCount === 0) return 0
  return Math.round((props.scenario.matchedCount / props.scenario.totalCount) * 100)
})
</script>

<template>
  <section class="total-card" aria-labelledby="total-heading" data-testid="total-card">
    <div class="total-top">
      <div>
        <p class="total-eyebrow">Расчёт по заявке</p>
        <h2 id="total-heading" class="total-title" data-testid="total-title">
          {{ scenario.totalTitle }}
        </h2>
      </div>
      <span class="total-badge" :class="scenario.isPreliminary ? 'is-preliminary' : 'is-final'">
        {{ scenario.isPreliminary ? 'Предварительно' : 'Финальный итог' }}
      </span>
    </div>

    <p class="total-amount tabular" data-testid="order-total">
      {{ scenario.totalFormatted }}
    </p>

    <div class="total-progress">
      <div class="total-progress-row">
        <span class="total-progress-text" data-testid="progress-text">{{ scenario.progressText }}</span>
        <span class="total-progress-percent tabular" aria-hidden="true">{{ progressPercent }}%</span>
      </div>
      <div
        class="progress-track"
        role="progressbar"
        aria-label="Подобрано позиций заявки"
        aria-valuemin="0"
        :aria-valuemax="scenario.totalCount"
        :aria-valuenow="scenario.matchedCount"
        :aria-valuetext="scenario.progressText"
      >
        <span class="progress-fill" :style="{ width: `${progressPercent}%` }" />
      </div>
    </div>

    <p class="total-caption" data-testid="total-caption">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <path d="M12 7.7h.01" />
      </svg>
      <span>{{ scenario.totalCaption }}</span>
    </p>
  </section>
</template>

<style scoped>
.total-card {
  padding: 26px 28px;
  border-radius: var(--radius-lg);
  color: #ffffff;
  background:
    radial-gradient(circle at 92% 8%, rgba(95, 194, 181, 0.24), transparent 34%),
    linear-gradient(135deg, #10211f 0%, #16302d 100%);
  box-shadow: var(--shadow-md);
}

.total-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.total-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: #9fc0bc;
}

.total-title {
  margin-top: 5px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

.total-badge {
  flex: none;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 650;
  line-height: 1.25;
  white-space: nowrap;
}

.total-badge.is-preliminary {
  color: #ffe1a8;
  background: rgba(255, 208, 120, 0.12);
  border: 1px solid rgba(255, 208, 120, 0.34);
}

.total-badge.is-final {
  color: #c5f0e8;
  background: rgba(95, 194, 181, 0.14);
  border: 1px solid rgba(95, 194, 181, 0.4);
}

.total-amount {
  margin-top: 14px;
  font-size: 40px;
  font-weight: 750;
  line-height: 1.1;
  letter-spacing: -0.025em;
}

.total-progress {
  margin-top: 20px;
}

.total-progress-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.total-progress-text {
  font-size: 14px;
  font-weight: 600;
  color: #e4efed;
}

.total-progress-percent {
  font-size: 12.5px;
  font-weight: 650;
  color: #9fc0bc;
}

.progress-track {
  height: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

.progress-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--highlight);
}

.total-caption {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 18px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.09);
  font-size: 13.5px;
  line-height: 1.5;
  color: #d7e5e2;
}

.total-caption svg {
  flex: none;
  margin-top: 1px;
  color: #9fc0bc;
}

@media (max-width: 640px) {
  .total-card {
    padding: 20px 16px;
  }

  .total-title {
    font-size: 18px;
  }

  .total-amount {
    font-size: 32px;
  }

  .total-badge {
    padding: 4px 9px;
    font-size: 11px;
  }
}
</style>
