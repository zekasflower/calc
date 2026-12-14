<script setup>
import { reactive, ref } from 'vue'
import { Moon, Sun } from 'lucide-vue-next'
import { useCalc } from './composables/useCalc'
import { useTheme } from './composables/useTheme'
import PageBase from './components/PageBase.vue'
import PageCalc from './components/PageCalc.vue'
import logoDark from './assets/logo-dark.svg'
import logoLight from './assets/logo-light.svg'

const { isDark, toggleTheme } = useTheme()

const calc = reactive(useCalc())
// Page 1 sets the base, Page 2 does the math.
const page = ref(1)
</script>

<template>
  <div class="relative min-h-dvh">
    <header class="absolute inset-x-0 top-6 flex justify-center">
      <!-- The logo is the way back to the base number. -->
      <button
        type="button"
        class="hover:opacity-70"
        aria-label="Calc, back to the base number"
        @click="page = 1"
      >
        <img :src="logoDark" alt="" width="80" height="29" class="hidden dark:block" />
        <img :src="logoLight" alt="" width="80" height="29" class="dark:hidden" />
      </button>
      <button
        type="button"
        class="absolute -top-px right-4 text-soft hover:text-text md:right-[72px]"
        :aria-label="isDark ? 'Switch to light' : 'Switch to dark'"
        @click="toggleTheme()"
      >
        <!-- Shows the mode you are in: moon on dark, sun on light. -->
        <component :is="isDark ? Moon : Sun" :size="32" :stroke-width="2" absolute-stroke-width />
      </button>
    </header>

    <PageBase v-if="page === 1" v-model="calc.base" @next="page = 2" />
    <PageCalc
      v-else
      v-model:base="calc.base"
      v-model:operation="calc.operation"
      v-model:input="calc.input"
      :output="calc.output"
    />

    <footer class="absolute inset-x-0 bottom-6 text-center font-credit text-credit text-soft">
      Created by: Divlopr
    </footer>
  </div>
</template>
