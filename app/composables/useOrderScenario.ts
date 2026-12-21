import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { baseOrder } from '~/data/order'
import { buildScenario, resolveDemoStateId } from '~/domain/status'

export function useOrderScenario() {
  const route = useRoute()

  const stateId = computed(() => resolveDemoStateId(route.query.state))
  const scenario = computed(() => buildScenario(baseOrder, stateId.value))

  return {
    baseOrder,
    stateId,
    scenario,
  }
}
