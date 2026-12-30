<script setup lang="ts">
import { computed, nextTick, watch } from 'vue';
import { useGameStore } from './stores/game';
import GameTable from './components/GameTable.vue';
import HomeView from './components/HomeView.vue';
import LobbyView from './components/LobbyView.vue';
import ResultsPanel from './components/ResultsPanel.vue';

const store = useGameStore();
const phase = computed(() => store.game?.phase ?? null);
const view = computed(() => {
  if (!store.snapshot || !phase.value) return 'home';
  if (phase.value === 'lobby') return 'lobby';
  return phase.value === 'roundOver' ? 'results' : 'table';
});
// Chaque écran s'ouvre par le haut.
watch(view, () => nextTick(() => window.scrollTo(0, 0)));
</script>

<template>
  <div class="app">
    <HomeView v-if="view === 'home'" />
    <LobbyView v-else-if="view === 'lobby'" />
    <ResultsPanel v-else-if="view === 'results'" />
    <GameTable v-else />

    <div class="messages">
      <Transition name="fade">
        <p v-if="!store.connected && store.snapshot" class="message light" role="status">
          Connexion interrompue, on vous ramène à la table…
        </p>
      </Transition>
      <Transition name="fade">
        <p v-if="store.notice" class="message" role="status">{{ store.notice }}</p>
      </Transition>
      <Transition name="fade">
        <p
          v-if="store.error && view !== 'home'"
          class="message bad"
          role="alert"
          data-testid="error"
        >
          {{ store.error }}
          <button type="button" @click="store.error = ''">OK</button>
        </p>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.messages {
  position: fixed;
  z-index: 60;
  top: max(12px, env(safe-area-inset-top));
  left: 50%;
  translate: -50% 0;
  width: min(460px, calc(100% - 24px));
  display: grid;
  justify-items: center;
  gap: 8px;
  pointer-events: none;
}
.message {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 18px;
  border-radius: var(--radius);
  background: var(--paper);
  color: var(--ink);
  font-weight: 650;
}
.light {
  background: var(--light);
}
.bad {
  background: var(--bad);
  color: #fff;
  pointer-events: auto;
}
.bad button {
  min-width: 44px;
  min-height: 44px;
  margin: -8px -10px -8px 0;
  border: 0;
  background: none;
  font-weight: 750;
  text-decoration: underline;
}
</style>
