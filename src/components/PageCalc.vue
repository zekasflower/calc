<script setup>
import { computed, onMounted, ref } from 'vue'
import { useClipboard } from '@vueuse/core'
import { Divide, Minus, Plus, X } from 'lucide-vue-next'
import { operations, typedNumber } from '../composables/useCalc'

const base = defineModel('base')
const operation = defineModel('operation')
const input = defineModel('input')
const props = defineProps({ output: { type: Number, default: null } })

const icons = { '×': X, '÷': Divide, '+': Plus, '−': Minus }
const names = { '×': 'Multiply', '÷': 'Divide', '+': 'Add', '−': 'Subtract' }

// Coming from Page 1, the next thing to type is the number.
const field = ref(null)
onMounted(() => field.value.focus())

// The result follows whatever is typed; no button to press.
const result = computed(() => props.output)

function step(by) {
  const next = Number(base.value) + by
  if (Number.isFinite(next)) base.value = next
}

const { copy, copied } = useClipboard({ copiedDuring: 1500 })

// Copying and clearing both hand the cursor back to Input.
function copyResult() {
  if (result.value === null) return
  copy(String(result.value))
  refocus()
}

function clear() {
  input.value = ''
  refocus()
}

function refocus() {
  field.value.focus()
}

// Long numbers get smaller so they stay inside their half.
const fit = (value) => ({ '--chars': String(value ?? '').length })
const inputFit = computed(() => fit(input.value))
const resultFit = computed(() => fit(result.value))
</script>

<template>
  <form class="calc" @submit.prevent>
    <div class="base box">
      <button type="button" class="hover:opacity-70" aria-label="Base down" @click="step(-1)">
        <Minus :size="32" :stroke-width="2" absolute-stroke-width />
      </button>
      <input
        :value="base"
        @input="base = typedNumber($event)"
        class="w-0 flex-1 text-center text-step font-bold outline-none"
        aria-label="Base number"
        inputmode="decimal"
        autocomplete="off"
        spellcheck="false"
      />
      <button type="button" class="hover:opacity-70" aria-label="Base up" @click="step(1)">
        <Plus :size="32" :stroke-width="2" absolute-stroke-width />
      </button>
    </div>

    <div class="ops box" role="radiogroup" aria-label="Operation">
      <!-- The lime chip slides to whichever operation is picked. -->
      <span class="chip bg-accent" :style="{ '--i': operations.indexOf(operation) }" />
      <button
        v-for="op in operations"
        :key="op"
        type="button"
        role="radio"
        :aria-checked="operation === op"
        :aria-label="names[op]"
        class="relative grid h-9 w-12 place-items-center rounded"
        :class="operation === op ? 'text-on-accent' : 'hover:opacity-70'"
        @click="operation = op"
      >
        <component :is="icons[op]" :size="32" :stroke-width="2" absolute-stroke-width />
      </button>
    </div>

    <div class="input cell">
      <input
        ref="field"
        :value="input"
        @input="input = typedNumber($event)"
        @keydown.esc="clear"
        class="big w-full text-center font-field outline-none placeholder:text-ghost"
        :style="inputFit"
        placeholder="Input"
        aria-label="Input"
        inputmode="decimal"
        autocomplete="off"
        spellcheck="false"
      />
    </div>

    <!-- Stays in place but out of sight while there is nothing to clear. -->
    <button
      type="button"
      class="clear text-label hover:opacity-70"
      :class="{ invisible: input === null || input === '' }"
      @click="clear"
    >
      Click to clear
    </button>

    <div class="divider bg-line" />

    <!-- The whole output side is one button, so copying is hard to miss. -->
    <button type="button" class="copy group" @click="copyResult">
      <span class="output cell">
        <span class="big" :class="result === null ? 'text-ghost' : 'text-accent'" :style="resultFit">
          {{ result ?? 'Output' }}
        </span>
      </span>
      <span
        class="label text-label transition-[color,opacity] duration-200 group-hover:opacity-70"
        :class="{ 'text-accent': copied }"
      >
        {{ copied ? 'Copied!' : 'Click to copy' }}
      </span>
    </button>
  </form>
</template>

<style scoped>
/* Rows and gaps are the Figma frames': phone (375 x 812) first, desktop (tablets too) below. */
.calc {
  display: grid;
  min-height: 100dvh;
  padding: 101px 0 72px;
  grid-template-columns: 1fr;
  grid-template-rows: repeat(4, auto) minmax(24px, 1fr) 60px auto;
  grid-template-areas:
    'input'
    'clear'
    'output'
    'copy'
    '.'
    'base'
    'ops';
  place-items: center;
}

.base { grid-area: base; }
.ops { grid-area: ops; margin-top: 24px; }
.input { grid-area: input; }
.clear { grid-area: clear; margin-top: 56px; }
.output { grid-row: 1; margin-top: 72px; }
.label { grid-row: 2; margin-top: 56px; }

/* Spans the output and its label, borrowing the page's rows. */
.copy {
  grid-area: 3 / 1 / 5 / 2;
  display: grid;
  grid-template-rows: subgrid;
  place-items: center;
  place-self: stretch;
}

/* Too big to shrink on press like the other buttons. */
.copy:active { transform: none; }
.divider { display: none; }

.box {
  display: flex;
  align-items: center;
  position: relative;
  justify-content: space-between;
  width: 305px;
  height: 60px;
  padding: 0 24px;
  border: 1px solid var(--frame);
  border-radius: 8px;
}

/* Four 48px chips share 255px, so each one starts 69px after the last. */
.chip {
  position: absolute;
  left: 24px;
  width: 48px;
  height: 36px;
  border-radius: 4px;
  transform: translateX(calc(var(--i) * 69px));
  transition: transform 0.25s cubic-bezier(0.3, 0.7, 0.2, 1), background-color 0.2s;
}

/* A cell is as tall as its number; the field inside may spill over evenly. */
.cell {
  --size: 5rem;
  container-type: inline-size;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: var(--size);
  padding: 0 16px;
}

/* Long numbers get smaller so they stay inside their cell. */
.big {
  font-weight: 500;
  font-size: min(var(--size), 100cqw / (max(var(--chars), 1) * 0.62));
  line-height: var(--size);
}

@media (min-width: 48rem) {
  .calc {
    padding: 101px 0 48px;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 60px minmax(24px, 146fr) 256px 56px 44px minmax(24px, 121fr);
    grid-template-areas:
      'base ops'
      '. .'
      'input output'
      '. .'
      'clear copy'
      '. .';
  }

  .ops,
  .clear,
  .output,
  .label {
    margin-top: 0;
  }

  /* The number's row down to its label, plus 64px of room above and below. */
  .copy {
    grid-area: 3 / 2 / 6 / 3;
    margin-block: -64px;
    padding-block: 64px;
  }
  .output { grid-row: 1; }
  .label { grid-row: 3; }

  .divider {
    display: block;
    grid-area: 3 / 1 / 4 / 3;
    width: 2px;
    height: 256px;
  }

  /* 128px at the Figma width (1280), smaller on narrower screens so "Output" fits its half. */
  .cell {
    --size: clamp(5rem, 10vw, 8rem);
    padding: 0 24px;
  }
}
</style>
