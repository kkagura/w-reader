<script setup lang="ts">
import type { CommandOutput } from '@/types/command'

defineProps<{
  outputs: CommandOutput[]
}>()
</script>

<template>
  <div class="command-history" aria-live="polite">
    <div
      v-for="output in outputs"
      :key="output.id"
      class="command-history__line"
      :class="`command-history__line--${output.kind}`"
    >
      <pre class="command-history__text">{{ output.text }}</pre>
    </div>
  </div>
</template>

<style scoped>
.command-history {
  display: flex;
  flex-direction: column;
  gap: 4px;
  height: 100%;
  overflow: auto;
  padding: 10px 14px;
}

.command-history__line {
  color: var(--muted);
}

.command-history__line--command {
  color: var(--accent);
}

.command-history__line--success {
  color: var(--success);
}

.command-history__line--error {
  color: var(--error);
}

.command-history__text {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font: inherit;
}
</style>
