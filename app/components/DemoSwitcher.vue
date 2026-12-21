<script setup lang="ts">
import type { DemoStateDefinition, DemoStateId } from '~/domain/status'
import { resolveDemoStateId } from '~/domain/status'

const props = defineProps<{
  current: DemoStateId
  states: readonly DemoStateDefinition[]
  notice: string
}>()

const route = useRoute()

const activeState = computed(() => resolveDemoStateId(props.current))

function stateLink(stateId: DemoStateId) {
  return {
    path: route.path,
    query: { state: stateId },
  }
}
</script>

<template>
  <section class="demo-switcher" aria-labelledby="demo-heading" data-testid="demo-switcher">
    <div class="demo-head">
      <div class="demo-title-wrap">
        <span class="demo-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 3h6M10 3v5.2L5.6 16a3 3 0 0 0 2.6 4.4h7.6a3 3 0 0 0 2.6-4.4L14 8.2V3" />
            <path d="M7.5 15h9" />
          </svg>
        </span>
        <div>
          <h2 id="demo-heading" class="demo-heading">Демо-режим: состояния заявки</h2>
          <p class="demo-sub">Учебные сценарии для показа интерфейса. Основной сценарий — без параметра в адресе.</p>
        </div>
      </div>
      <nav class="demo-nav" aria-label="Переключение демо-состояний">
        <NuxtLink
          v-for="state in states"
          :key="state.id"
          :to="stateLink(state.id)"
          class="demo-tab"
          :class="{ 'is-active': state.id === activeState }"
          :aria-current="state.id === activeState ? 'page' : undefined"
          :data-testid="`demo-state-${state.id}`"
        >
          {{ state.label }}
        </NuxtLink>
      </nav>
    </div>
    <p class="demo-notice" data-testid="demo-notice">
      <span class="demo-notice-label">Что показано:</span>
      {{ notice }}
    </p>
  </section>
</template>

<style scoped>
.demo-switcher {
  margin-top: 16px;
  padding: 16px 18px;
  background: #edf3f1;
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-md);
  color: var(--ink-soft);
}

.demo-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 20px;
}

.demo-title-wrap {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.demo-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--surface);
  color: var(--accent-ink);
  border: 1px solid var(--line);
}

.demo-heading {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--ink);
}

.demo-sub {
  margin-top: 2px;
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--muted);
}

.demo-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--line);
  border-radius: 999px;
}

.demo-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.2;
  color: var(--ink-soft);
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.demo-tab:hover {
  background: var(--accent-soft);
  color: var(--accent-ink);
}

.demo-tab.is-active {
  background: var(--accent);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(14, 92, 85, 0.2);
}

.demo-notice {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(189, 204, 200, 0.6);
  font-size: 13px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.demo-notice-label {
  font-weight: 700;
  color: var(--ink);
}

@media (max-width: 640px) {
  .demo-switcher {
    padding: 14px;
  }

  .demo-nav {
    width: 100%;
    border-radius: 14px;
  }

  .demo-tab {
    flex: 1 1 auto;
    min-height: 40px;
    padding-inline: 10px;
    font-size: 12.5px;
  }
}

@media (max-width: 480px) {
  .demo-nav {
    flex-direction: column;
    border-radius: 16px;
  }

  .demo-tab {
    flex: 1 1 100%;
  }
}
</style>
