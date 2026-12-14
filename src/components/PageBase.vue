<script setup>
import { onMounted, ref } from 'vue'
import AppButton from './AppButton.vue'
import { typedNumber } from '../composables/useCalc'

const base = defineModel()
const emit = defineEmits(['next'])

// Ready to type, on first load and when coming back through the logo.
const field = ref(null)
onMounted(() => field.value.focus())

function next() {
  // Nothing to calculate with until the base is a number.
  if (base.value === null || base.value === '') return
  if (!Number.isFinite(Number(base.value))) return
  emit('next')
}
</script>

<template>
  <form class="grid min-h-dvh place-items-center px-4 pt-1 md:px-[72px] md:pt-0 md:pb-0.5" @submit.prevent="next">
    <div class="w-full">
      <div class="group relative">
        <!-- As tall as one tight line of text plus 24px above and below. A text
             field won't shrink its own line, so the height does the tightening. -->
        <input
          ref="field"
          :value="base"
          @input="base = typedNumber($event)"
          class="block h-[calc(1em+3rem+2px)] w-full border-b-2 border-line text-center font-field text-base-sm leading-none md:text-base-lg font-medium outline-none placeholder:text-hint"
          placeholder="Base number"
          aria-label="Base number"
          inputmode="decimal"
          autocomplete="off"
          spellcheck="false"
        />
        <!-- On focus the light line grows over the grey one, from the middle out. -->
        <span
          class="absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 bg-text transition-transform duration-300 ease-out group-focus-within:scale-x-100"
        />
      </div>
      <AppButton type="submit" class="mx-auto mt-10 block h-16 w-full sm:h-15 sm:w-60">Next</AppButton>
    </div>
  </form>
</template>
