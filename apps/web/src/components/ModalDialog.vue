<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

defineProps<{ title: string; dismissible?: boolean }>();
const emit = defineEmits<{ close: [] }>();
const panel = ref<HTMLElement | null>(null);
let previousFocus: HTMLElement | null = null;

const focusable = () =>
  Array.from(
    panel.value?.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea, a[href]') ??
      [],
  );

function keydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('close');
  if (event.key !== 'Tab') return;
  const elements = focusable();
  const first = elements[0];
  const last = elements.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}

onMounted(async () => {
  previousFocus = document.activeElement as HTMLElement | null;
  document.addEventListener('keydown', keydown);
  await nextTick();
  (panel.value?.querySelector<HTMLElement>('input, textarea') ?? focusable()[0])?.focus();
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', keydown);
  previousFocus?.focus();
});
</script>

<template>
  <Teleport to="body">
    <div class="backdrop on-paper" @click.self="emit('close')">
      <section ref="panel" role="dialog" aria-modal="true" :aria-label="title" class="dialog">
        <button type="button" class="close" aria-label="Fermer" @click="emit('close')">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path stroke="currentColor" stroke-width="2.6" d="m5 5 14 14M19 5 5 19" />
          </svg>
        </button>
        <h2>{{ title }}</h2>
        <slot />
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.backdrop {
  position: fixed;
  z-index: 50;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgb(24 10 16 / 0.72);
}
.dialog {
  position: relative;
  width: min(520px, 100%);
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  padding: 26px;
  background: var(--paper);
  color: var(--ink);
}
.dialog h2 {
  margin: 0 44px 16px 0;
  font-size: 1.7rem;
}
.close {
  position: absolute;
  top: 16px;
  right: 14px;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: var(--radius);
  background: none;
}
.close:hover {
  background: var(--shade);
}
</style>
