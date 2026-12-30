<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { sendReport, type ReportResult } from '../lib/report';
import ModalDialog from './ModalDialog.vue';

const props = defineProps<{
  game: string;
  room?: string | undefined;
  phase?: string | undefined;
}>();

const TEXT: Record<ReportResult, string> = {
  sent: 'Merci ! Votre signalement est bien arrivé.',
  offline: 'Le signalement fonctionne sur la version en ligne.',
  too_many: 'Déjà plusieurs signalements : merci, on regarde.',
  invalid: 'Décrivez le problème en quelques mots.',
  error: 'Envoi impossible pour le moment, réessayez plus tard.',
};

const open = ref(false);
const text = ref('');
const busy = ref(false);
const result = ref<ReportResult | null>(null);
const area = ref<HTMLTextAreaElement | null>(null);

async function show(): Promise<void> {
  open.value = true;
  await nextTick();
  area.value?.focus();
}
function close(): void {
  open.value = false;
  if (result.value === 'sent') text.value = '';
  result.value = null;
}
async function submit(): Promise<void> {
  busy.value = true;
  result.value = await sendReport(props.game, text.value, { room: props.room, phase: props.phase });
  busy.value = false;
}
</script>

<template>
  <button type="button" class="link" @click="show">Signaler un bug</button>
  <ModalDialog v-if="open" title="Signaler un bug" @close="close">
    <div class="form">
      <textarea
        ref="area"
        v-model="text"
        rows="5"
        maxlength="600"
        class="input"
        aria-label="Votre message"
        placeholder="Que s’est-il passé ? Qu’attendiez-vous ?"
      />
      <p class="note">
        On joint le jeu, le code de la table et votre navigateur. Jamais votre adresse IP. ({{
          text.length
        }}/600)
      </p>
      <p v-if="result" class="result" role="status">{{ TEXT[result] }}</p>
      <div class="actions">
        <button type="button" class="btn" @click="close">
          {{ result === 'sent' ? 'Fermer' : 'Annuler' }}
        </button>
        <button
          v-if="result !== 'sent'"
          type="button"
          class="btn btn-main"
          :disabled="busy || text.trim().length < 3"
          @click="submit"
        >
          Envoyer
        </button>
      </div>
    </div>
  </ModalDialog>
</template>

<style scoped>
.link {
  min-height: 44px;
  padding: 0 4px;
  border: 0;
  background: none;
  white-space: nowrap;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.form {
  display: grid;
  gap: 12px;
}
textarea {
  resize: vertical;
}
.note {
  color: var(--muted);
  font-size: 0.95rem;
}
.result {
  padding: 10px 14px;
  border-radius: var(--radius);
  background: #d6e8dc;
  font-weight: 600;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}
</style>
