import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useReducedMotion() {
  const query =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null

  const prefersReducedMotion = ref(query ? query.matches : false)

  function handleChange(event: MediaQueryListEvent) {
    prefersReducedMotion.value = event.matches
  }

  onMounted(() => {
    query?.addEventListener('change', handleChange)
  })

  onBeforeUnmount(() => {
    query?.removeEventListener('change', handleChange)
  })

  return { prefersReducedMotion }
}
