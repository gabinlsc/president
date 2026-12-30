<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '../stores/game';

const store = useGameStore();
const lines = computed(() => [...store.log].reverse().slice(0, 5));
</script>

<template>
  <aside aria-label="Le fil de la partie">
    <TransitionGroup name="log" tag="ol" aria-live="polite" aria-relevant="additions">
      <li v-for="line in lines" :key="line.id">{{ line.text }}</li>
    </TransitionGroup>
  </aside>
</template>

<style scoped>
ol {
  display: grid;
  gap: 6px;
}
li {
  color: var(--on-cloth-muted);
  line-height: 1.4;
}
li:first-child {
  color: var(--on-cloth);
  font-weight: 650;
}
.log-enter-active {
  transition: opacity 0.25s;
}
.log-enter-from {
  opacity: 0;
}
.log-leave-active {
  display: none;
}
</style>
