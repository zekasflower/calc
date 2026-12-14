import { computed, ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'

export const operations = ['×', '÷', '+', '−']

const apply = {
  '×': (base, n) => n * base,
  '÷': (base, n) => n / base,
  '+': (base, n) => n + base,
  '−': (base, n) => n - base,
}

/**
 * Keeps only what a number can hold: digits, one leading minus, one point.
 * Arabic (٠-٩) and Persian (۰-۹) digits are turned into 0-9 on the way in.
 */
export function cleanNumber(text) {
  const raw = String(text)
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0)
    .replace(/[,٫،]/g, '.')
    .trim()
  const minus = /^[-−]/.test(raw) ? '-' : ''
  const [whole, ...rest] = raw.replace(/[^0-9.]/g, '').split('.')
  return minus + whole + (rest.length ? '.' + rest.join('') : '')
}

/** For a field's input event: drops anything that isn't part of a number. */
export function typedNumber(event) {
  const clean = cleanNumber(event.target.value)
  if (event.target.value !== clean) event.target.value = clean
  return clean
}

/**
 * The whole idea of Calc: set a base number once, pick an operation,
 * then just type the next number. Example: base 16, ×, 1.5 gives 24.
 */
export function useCalc() {
  // The base and the operation are remembered for the next visit.
  const base = useLocalStorage('calc-base', '')
  const operation = useLocalStorage('calc-operation', '×')
  if (!Number.isFinite(Number(base.value))) base.value = ''
  if (!operations.includes(operation.value)) operation.value = '×'
  const input = ref(null)

  const output = computed(() => {
    if (base.value === null || input.value === null) return null
    if (base.value === '' || input.value === '') return null
    const result = apply[operation.value](Number(base.value), Number(input.value))
    if (!Number.isFinite(result)) return null
    // Three decimals at most, with no trailing zeros: 16 ÷ 3 gives 5.333.
    return Number(result.toFixed(3))
  })

  return { base, operation, input, output, operations }
}
