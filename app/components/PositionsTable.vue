<script setup lang="ts">
import type { OrderItem } from '~/domain/order'
import { formatRub } from '~/domain/money'

defineProps<{
  items: readonly OrderItem[]
}>()

function formatPositionNumber(id: number): string {
  return String(id).padStart(2, '0')
}
</script>

<template>
  <section class="card positions-card" aria-labelledby="positions-heading">
    <header class="positions-head">
      <div>
        <p class="eyebrow">Состав заявки</p>
        <h2 id="positions-heading" class="positions-title">Позиции заявки</h2>
      </div>
      <span class="chip chip-accent tabular" data-testid="positions-count">
        {{ items.length }} позиций
      </span>
    </header>

    <div class="positions-table-wrap">
      <table class="positions-table">
        <caption class="sr-only">
          Позиции заявки: исходное наименование покупателя, предложенный товар поставщика, количество, цена, сумма и срок отгрузки
        </caption>
        <thead>
          <tr>
            <th scope="col" class="col-num">№</th>
            <th scope="col" class="col-position">Позиция заявки и предложение</th>
            <th scope="col" class="col-qty">Кол-во</th>
            <th scope="col" class="col-price">Цена</th>
            <th scope="col" class="col-sum">Сумма</th>
            <th scope="col" class="col-eta">Отгрузка</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in items"
            :key="item.id"
            class="position-row"
            :class="`is-${item.status}`"
            :data-testid="'position-row'"
            :data-status="item.status"
            :data-position-id="item.id"
          >
            <td class="col-num" data-label="№">
              <span class="row-index tabular">{{ formatPositionNumber(item.id) }}</span>
            </td>

            <td class="col-position" data-label="Позиция">
              <div class="position-pair">
                <div class="client-pos">
                  <span class="mini-label">В вашей заявке</span>
                  <p class="client-name">{{ item.clientName }}</p>
                </div>

                <div v-if="item.status === 'matched'" class="supplier-pos">
                  <span class="mini-label mini-label-accent">
                    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
                    </svg>
                    Предложено поставщиком
                  </span>
                  <p class="supplier-name">
                    {{ item.supplierName }}
                    <span v-if="item.isDemoAddition" class="demo-add">демо-подбор</span>
                  </p>
                  <p class="sku">
                    Артикул поставщика:
                    <span class="sku-code">{{ item.supplierSku }}</span>
                  </p>
                </div>

                <div v-else class="pending-pos">
                  <span class="chip chip-amber pending-chip">
                    <span class="pending-dot" aria-hidden="true" />
                    Ожидает подбора
                  </span>
                  <p class="pending-text">
                    Подбираем товар поставщика. Цена, сумма и срок отгрузки появятся после подбора.
                  </p>
                </div>
              </div>
            </td>

            <td class="col-qty" data-label="Кол-во">
              <span class="tabular">{{ item.quantity }} {{ item.unit }}</span>
            </td>

            <td class="col-price tabular" data-label="Цена">
              <template v-if="item.unitPriceKopecks !== null">
                {{ formatRub(item.unitPriceKopecks) }}
              </template>
              <span v-else class="empty-value" aria-label="Цена пока не определена">—</span>
            </td>

            <td class="col-sum" data-label="Сумма">
              <template v-if="item.lineTotalKopecks !== null">
                <span class="sum-value tabular">{{ formatRub(item.lineTotalKopecks) }}</span>
              </template>
              <span v-else class="empty-value empty-sum">
                <span aria-hidden="true" class="empty-dash">—</span>
                <span class="empty-note">не входит в итог</span>
              </span>
            </td>

            <td class="col-eta" data-label="Отгрузка">
              <template v-if="item.shippingEta">
                {{ item.shippingEta }}
              </template>
              <span v-else class="muted">После подбора</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.positions-card {
  overflow: hidden;
}

.positions-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 24px 18px;
}

.positions-title {
  margin-top: 4px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.positions-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: auto;
}

.positions-table thead th {
  padding: 10px 12px;
  background: var(--surface-soft);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-align: left;
  color: var(--muted);
  vertical-align: middle;
}

.positions-table thead th:first-child,
.positions-table tbody td:first-child {
  padding-left: 24px;
}

.positions-table thead th:last-child,
.positions-table tbody td:last-child {
  padding-right: 24px;
}

.positions-table tbody td {
  padding: 18px 12px;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.positions-table tbody tr:last-child td {
  border-bottom: 0;
}

.positions-table tbody tr.is-pending td {
  background: #fcfaf5;
}

.col-num {
  width: 50px;
}

.col-qty {
  width: 86px;
  white-space: nowrap;
}

.col-price {
  width: 108px;
  text-align: right !important;
  white-space: nowrap;
}

.col-sum {
  width: 124px;
  text-align: right !important;
  white-space: nowrap;
}

.col-eta {
  width: 142px;
  font-size: 12.5px !important;
  color: var(--ink-soft);
}

.row-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 28px;
  padding: 0 6px;
  border-radius: 8px;
  background: var(--surface-soft);
  border: 1px solid var(--line);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-soft);
}

.is-pending .row-index {
  background: var(--amber-bg);
  border-color: var(--amber-line);
  color: var(--amber);
}

.position-pair {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.client-pos,
.supplier-pos {
  min-width: 0;
}

.mini-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 4px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
}

.mini-label-accent {
  color: var(--accent-ink);
}

.client-name {
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--ink-soft);
  overflow-wrap: anywhere;
}

.supplier-pos {
  padding: 10px 12px;
  border-left: 3px solid var(--accent);
  border-radius: 0 10px 10px 0;
  background: var(--accent-soft);
}

.supplier-name {
  font-size: 14.5px;
  font-weight: 650;
  line-height: 1.42;
  color: var(--ink);
  overflow-wrap: anywhere;
}

.demo-add {
  display: inline-block;
  margin-left: 4px;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--amber-bg);
  border: 1px solid var(--amber-line);
  color: var(--amber);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
  vertical-align: 1px;
}

.sku {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--muted);
}

.sku-code {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid #c7dfdb;
  font-size: 11.5px;
  font-weight: 650;
  color: var(--accent-ink);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.pending-pos {
  padding: 12px 13px;
  border: 1px dashed var(--amber-line);
  border-radius: 12px;
  background: var(--amber-bg);
}

.pending-chip {
  white-space: normal;
}

.pending-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #c68011;
  flex: none;
}

.pending-text {
  margin-top: 7px;
  font-size: 12.5px;
  line-height: 1.45;
  color: #654510;
}

.empty-value {
  color: var(--muted);
  font-weight: 500;
}

.empty-sum {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  white-space: normal;
}

.empty-dash {
  font-size: 15px;
  line-height: 1.1;
  color: var(--amber);
  font-weight: 700;
}

.empty-note {
  font-size: 10.5px;
  line-height: 1.25;
  color: var(--amber);
  font-weight: 600;
}

.sum-value {
  font-weight: 700;
  color: var(--ink);
}

.muted {
  color: var(--muted);
}

@media (max-width: 860px) {
  .positions-head {
    padding: 18px 16px 12px;
  }

  .positions-title {
    font-size: 20px;
  }

  .positions-table-wrap {
    padding: 0 12px 12px;
  }

  .positions-table,
  .positions-table tbody {
    display: block;
    width: 100%;
  }

  .positions-table thead {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  .positions-table tbody tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 2px 16px;
    margin-bottom: 12px;
    padding: 15px 14px;
    background: var(--surface-soft);
    border: 1px solid var(--line);
    border-radius: 14px;
  }

  .positions-table tbody tr:last-child {
    margin-bottom: 0;
  }

  .positions-table tbody tr.is-pending {
    background: #fcfaf5;
    border-color: var(--amber-line);
  }

  .positions-table tbody td,
  .positions-table tbody tr.is-pending td {
    display: block;
    width: auto;
    padding: 4px 0;
    border: 0;
    background: transparent;
    text-align: left !important;
    white-space: normal;
  }

  .positions-table tbody td:first-child,
  .positions-table tbody td:last-child {
    padding-left: 0;
    padding-right: 0;
  }

  .col-num {
    grid-column: 1 / -1;
  }

  .col-position {
    grid-column: 1 / -1;
    margin-bottom: 8px;
  }

  .col-qty {
    grid-column: 1;
  }

  .col-price {
    grid-column: 2;
  }

  .col-sum {
    grid-column: 1;
  }

  .col-eta {
    grid-column: 2;
    width: auto;
  }

  .col-qty::before,
  .col-price::before,
  .col-sum::before,
  .col-eta::before {
    content: attr(data-label);
    display: block;
    margin-bottom: 2px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .col-price,
  .col-sum {
    padding-top: 10px !important;
    margin-top: 6px;
    border-top: 1px dashed var(--line) !important;
  }

  .col-eta {
    padding-top: 10px !important;
    margin-top: 6px;
    border-top: 1px dashed var(--line) !important;
  }

  .empty-sum {
    align-items: flex-start;
  }
}

@media (max-width: 360px) {
  .positions-table tbody tr {
    gap: 2px 10px;
    padding: 13px 12px;
  }
}
</style>
