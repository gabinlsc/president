<script setup lang="ts">
import { computed, ref } from 'vue';
import { useGameStore } from '../stores/game';
import ModalDialog from './ModalDialog.vue';
import ReportButton from './ReportButton.vue';
import RulesDialog from './RulesDialog.vue';

/** Haut de l'écran : le logo de glsc.fr (retour à la salle de jeux, ou quitter la table), les règles. */
const store = useGameStore();
const showRules = ref(false);
const confirmLeave = ref(false);
const phase = computed(() => store.game?.phase);

async function leave(): Promise<void> {
  if (await store.leave()) confirmLeave.value = false;
}
</script>

<template>
  <nav class="bar" aria-label="Navigation">
    <button v-if="store.snapshot" type="button" class="back" @click="confirmLeave = true">
      <img src="/favicon.svg?v=2" alt="" width="36" height="36" />
      Quitter
    </button>
    <a v-else class="back" href="https://games.glsc.fr">
      <img src="/favicon.svg?v=2" alt="" width="36" height="36" />
      Salle de jeux
    </a>
    <span class="right">
      <ReportButton
        v-if="store.snapshot"
        class="report"
        game="president"
        :room="store.snapshot.code"
        :phase="phase"
      />
      <button type="button" class="rules" @click="showRules = true">Les règles</button>
    </span>

    <RulesDialog v-if="showRules" @close="showRules = false" />
    <ModalDialog v-if="confirmLeave" title="Quitter la table ?" @close="confirmLeave = false">
      <p>
        {{
          phase === 'lobby'
            ? 'Votre place sera libérée.'
            : 'Un bot reprendra vos cartes jusqu’à la fin de la partie.'
        }}
      </p>
      <div class="actions">
        <button type="button" class="btn" @click="confirmLeave = false">Rester</button>
        <button type="button" class="btn btn-main" :disabled="store.pending" @click="leave">
          Quitter
        </button>
      </div>
    </ModalDialog>
  </nav>
</template>

<style scoped>
.bar {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.back,
.rules {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 650;
  white-space: nowrap;
  text-decoration: none;
}
.back:hover,
.rules:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.back img {
  display: block;
}
.right {
  display: flex;
  align-items: center;
  gap: 20px;
}
.report {
  color: var(--on-wall-muted);
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 22px;
}
@media (max-width: 480px) {
  .right {
    gap: 12px;
  }
  .bar {
    font-size: 0.9rem;
    gap: 6px;
  }
}
</style>
