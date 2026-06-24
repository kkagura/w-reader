<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'

defineProps<{
  history: string[]
  isBusy: boolean
}>()

const emit = defineEmits<{
  submit: [value: string]
}>()

const model = defineModel<string>({ required: true })
const inputEl = useTemplateRef<HTMLInputElement>('inputEl')
const historyIndex = shallowRef(-1)

function focus() {
  inputEl.value?.focus()
}

function handleSubmit() {
  historyIndex.value = -1
  emit('submit', model.value)
}

function handleHistory(event: KeyboardEvent, history: string[]) {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
    return
  }

  if (!history.length) {
    return
  }

  event.preventDefault()
  if (event.key === 'ArrowUp') {
    historyIndex.value = Math.min(historyIndex.value + 1, history.length - 1)
  }
  else {
    historyIndex.value = Math.max(historyIndex.value - 1, -1)
  }

  model.value = historyIndex.value >= 0 ? history[historyIndex.value] : ''
}

defineExpose({ focus })
</script>

<template>
  <form class="command-input" @submit.prevent="handleSubmit">
    <span class="command-input__prompt">&gt;</span>
    <input
      ref="inputEl"
      v-model="model"
      class="command-input__field"
      :disabled="isBusy"
      spellcheck="false"
      autocomplete="off"
      aria-label="Reader command"
      @keydown="handleHistory($event, history)"
    >
    <span v-if="isBusy" class="command-input__busy">running</span>
  </form>
</template>

<style scoped>
.command-input {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  min-height: 44px;
  border-top: 1px solid var(--line);
  background: var(--panel);
  padding: 0 14px;
}

.command-input__prompt {
  color: var(--accent);
  margin-right: 10px;
}

.command-input__field {
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
}

.command-input__field:disabled {
  opacity: 0.55;
}

.command-input__busy {
  color: var(--muted);
  font-size: 12px;
  margin-left: 12px;
  text-transform: uppercase;
}
</style>
