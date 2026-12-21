<script setup lang="ts">
import type { Scenario } from '~/domain/status'

defineProps<{
  scenario: Scenario
}>()
</script>

<template>
  <section class="card status-panel" aria-labelledby="status-heading" data-testid="status-panel">
    <div class="status-head">
      <div>
        <p class="eyebrow">Обработка заявки</p>
        <h2 id="status-heading" class="status-title">Ход обработки</h2>
      </div>
      <span class="chip chip-accent tabular" data-testid="stage-counter">
        Этап {{ scenario.stageIndex + 1 }} из {{ scenario.stageCount }}
      </span>
    </div>

    <ol class="stepper" aria-label="Этапы обработки заявки">
      <li
        v-for="stage in scenario.stages"
        :key="stage.id"
        class="step"
        :class="[`is-${stage.status}`, { 'is-current': stage.status === 'current' }]"
        :aria-current="stage.status === 'current' ? 'step' : undefined"
        :data-testid="`stage-${stage.id}`"
        :data-stage-status="stage.status"
      >
        <span class="step-marker" aria-hidden="true">
          <svg v-if="stage.status === 'done'" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="m4.5 10.5 3.6 3.6 7.4-7.8" />
          </svg>
          <template v-else>{{ stage.stepNumber }}</template>
        </span>
        <span class="step-copy">
          <span class="step-label">
            {{ stage.label }}
            <span v-if="stage.status === 'done'" class="sr-only">— этап пройден</span>
            <span v-else-if="stage.status === 'current'" class="sr-only">— текущий этап</span>
            <span v-else class="sr-only">— впереди</span>
          </span>
          <span class="step-description">{{ stage.shortDescription }}</span>
        </span>
      </li>
    </ol>

    <div class="status-details">
      <div class="detail-block">
        <h3 class="detail-label">
          <span class="detail-dot is-now" aria-hidden="true" />
          Сейчас
        </h3>
        <p class="detail-text" data-testid="current-summary">{{ scenario.currentSummary }}</p>
      </div>
      <div class="detail-block">
        <h3 class="detail-label">
          <span class="detail-dot is-next" aria-hidden="true" />
          Что дальше
        </h3>
        <p class="detail-text" data-testid="next-step">{{ scenario.nextStep }}</p>
      </div>
    </div>

    <div
      class="action-callout"
      :class="scenario.requiresBuyerAction ? 'is-required' : 'is-quiet'"
      data-testid="buyer-action"
      :data-required="String(scenario.requiresBuyerAction)"
    >
      <span class="action-icon" aria-hidden="true">
        <svg v-if="scenario.requiresBuyerAction" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 8v5" />
          <path d="M12 16.5h.01" />
          <circle cx="12" cy="12" r="9" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.2 12.3 2.5 2.5 5.1-5.4" />
        </svg>
      </span>
      <div>
        <p class="action-title" data-testid="buyer-action-title">{{ scenario.buyerAction.title }}</p>
        <p class="action-text">{{ scenario.buyerAction.text }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.status-panel {
  margin-top: 20px;
  padding: 26px 28px;
}

.status-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.status-title {
  margin-top: 4px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.stepper {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 22px;
}

.step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.step:not(:last-child)::after {
  content: "";
  position: absolute;
  top: 15px;
  left: 42px;
  right: -10px;
  height: 2px;
  background: var(--line);
}

.step.is-done:not(:last-child)::after {
  background: var(--highlight);
}

.step-marker {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 13px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  border: 1.5px solid var(--line-strong);
  background: var(--surface);
  color: var(--muted);
}

.step.is-done .step-marker {
  background: var(--accent);
  border-color: var(--accent);
  color: #ffffff;
}

.step.is-current .step-marker {
  background: var(--surface);
  border: 2px solid var(--accent);
  color: var(--accent-ink);
  box-shadow: 0 0 0 4px var(--accent-soft);
}

.step-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.step-label {
  font-size: 13.5px;
  font-weight: 650;
  line-height: 1.3;
  color: var(--ink-soft);
}

.step.is-current .step-label {
  color: var(--accent-ink);
  font-weight: 750;
}

.step.is-upcoming .step-label {
  color: var(--muted);
}

.step-description {
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.35;
  color: var(--muted);
}

.step.is-done .step-description {
  color: var(--ink-soft);
}

.status-details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.detail-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--muted);
}

.detail-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.detail-dot.is-now {
  background: var(--highlight);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.detail-dot.is-next {
  background: transparent;
  border: 2px solid var(--line-strong);
}

.detail-text {
  margin-top: 8px;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.action-callout {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 20px;
  padding: 14px 16px;
  border-radius: var(--radius-md);
}

.action-callout.is-required {
  background: var(--amber-bg);
  border: 1px solid var(--amber-line);
}

.action-callout.is-quiet {
  background: var(--surface-soft);
  border: 1px solid var(--line);
}

.action-icon {
  display: inline-flex;
  flex: none;
  margin-top: 1px;
}

.action-callout.is-required .action-icon {
  color: var(--amber);
}

.action-callout.is-quiet .action-icon {
  color: var(--accent);
}

.action-title {
  font-size: 14px;
  font-weight: 750;
  line-height: 1.35;
  color: var(--ink);
}

.action-text {
  margin-top: 3px;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

@media (max-width: 900px) {
  .stepper {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 22px;
  }

  .step:nth-child(2)::after {
    display: none;
  }
}

@media (max-width: 640px) {
  .status-panel {
    padding: 20px 16px;
  }

  .status-title {
    font-size: 20px;
  }

  .stepper {
    grid-template-columns: 1fr;
    gap: 0;
    margin-top: 18px;
  }

  .step {
    flex-direction: row;
    align-items: flex-start;
    gap: 11px;
    padding-bottom: 16px;
  }

  .step:last-child {
    padding-bottom: 0;
  }

  .step:not(:last-child)::after,
  .step:nth-child(2)::after {
    display: block;
    top: 36px;
    bottom: 4px;
    left: 15px;
    right: auto;
    width: 2px;
    height: auto;
  }

  .step-copy {
    padding-top: 4px;
  }

  .status-details {
    grid-template-columns: 1fr;
    gap: 16px;
    margin-top: 20px;
    padding-top: 18px;
  }

  .action-callout {
    margin-top: 16px;
    padding: 13px 14px;
  }
}
</style>
