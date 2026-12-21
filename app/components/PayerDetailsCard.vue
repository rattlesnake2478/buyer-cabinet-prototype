<script setup lang="ts">
import type { Payer } from '~/domain/order'

defineProps<{
  payer: Payer
}>()
</script>

<template>
  <section class="card payer-card" aria-labelledby="payer-heading" data-testid="payer-card">
    <div class="payer-head">
      <div>
        <p class="eyebrow">Реквизиты</p>
        <h2 id="payer-heading" class="payer-title">Покупатель и плательщик</h2>
      </div>
      <span class="chip chip-amber">Учебные реквизиты</span>
    </div>

    <dl class="payer-list">
      <div class="payer-row payer-row-full">
        <dt>Наименование</dt>
        <dd class="payer-name" data-testid="payer-name">{{ payer.name }}</dd>
      </div>
      <div class="payer-row">
        <dt>ИНН</dt>
        <dd class="tabular" data-testid="payer-inn">{{ payer.inn }}</dd>
      </div>
      <div class="payer-row">
        <dt>КПП</dt>
        <dd class="tabular" data-testid="payer-kpp">{{ payer.kpp }}</dd>
      </div>
      <div class="payer-row payer-row-full">
        <dt>Адрес</dt>
        <dd>{{ payer.address }}</dd>
      </div>
      <div class="payer-row payer-row-full">
        <dt>Email</dt>
        <dd>
          <a class="payer-email" :href="`mailto:${payer.email}`">{{ payer.email }}</a>
        </dd>
      </div>
    </dl>

    <p class="payer-note" data-testid="payer-note">
      {{ payer.note }}
    </p>
  </section>
</template>

<style scoped>
.payer-card {
  padding: 22px;
}

.payer-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 12px;
}

.payer-title {
  margin-top: 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.payer-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
  margin-top: 18px;
}

.payer-row {
  min-width: 0;
}

.payer-row-full {
  grid-column: 1 / -1;
}

.payer-list dt {
  margin-bottom: 3px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--muted);
}

.payer-list dd {
  font-size: 14px;
  line-height: 1.45;
  color: var(--ink);
  overflow-wrap: anywhere;
}

.payer-name {
  font-weight: 650;
}

.payer-email {
  font-weight: 550;
  text-underline-offset: 3px;
}

.payer-note {
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--surface-soft);
  border: 1px solid var(--line);
  font-size: 12px;
  line-height: 1.45;
  color: var(--muted);
}

@media (max-width: 380px) {
  .payer-list {
    grid-template-columns: 1fr;
  }
}
</style>
