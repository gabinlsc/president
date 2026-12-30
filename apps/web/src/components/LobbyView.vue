<script setup lang="ts">
import { computed } from 'vue';
import { MAX_PLAYERS, MIN_PLAYERS } from '@president/shared';
import { useGameStore } from '../stores/game';
import { assignAnimals } from '../lib/animals';
import PortraitFrame from './PortraitFrame.vue';
import SalonCat from './SalonCat.vue';
import TopBar from './TopBar.vue';

const store = useGameStore();
const snapshot = computed(() => store.snapshot!);
const animals = computed(() => assignAnimals(snapshot.value.members.map((m) => m.name)));
const free = computed(() => Math.max(0, MAX_PLAYERS - snapshot.value.members.length));
const enough = computed(() => snapshot.value.members.length >= MIN_PLAYERS);

async function invite(): Promise<void> {
  const { code } = snapshot.value;
  const url = `${window.location.origin}/?table=${code}`;
  try {
    if (navigator.share) {
      await navigator.share({
        title: 'Le Président',
        text: `Rejoignez ma table de Président : ${code}`,
        url,
      });
      return;
    }
    await navigator.clipboard.writeText(url);
    store.toast('Lien copié.');
  } catch (e) {
    if ((e as Error).name !== 'AbortError') store.toast(`Donnez-leur le code : ${code}`);
  }
}
</script>

<template>
  <div class="wall on-wall">
    <div class="inner top">
      <TopBar />
      <header>
        <h1>
          <span>Votre table</span>
          <strong data-testid="room-code">{{ snapshot.code }}</strong>
        </h1>
        <button type="button" class="btn invite" @click="invite">Inviter des amis</button>
      </header>
      <ul>
        <li v-for="(member, i) in snapshot.members" :key="member.id" data-testid="lobby-member">
          <PortraitFrame :animal="animals[i]!" :lit="member.connected" />
          <strong>{{ member.name }}</strong>
          <span>{{
            !member.connected
              ? 'Déconnecté'
              : member.id === snapshot.hostId
                ? member.id === snapshot.selfId
                  ? 'Hôte, vous'
                  : 'Hôte'
                : member.id === snapshot.selfId
                  ? 'Vous'
                  : ''
          }}</span>
        </li>
        <li v-for="i in free" :key="`free-${i}`" class="free">
          <PortraitFrame />
          <span>Libre</span>
        </li>
      </ul>
    </div>
  </div>
  <main class="cloth">
    <div class="inner action">
      <SalonCat v-if="snapshot.members.length < 7" class="cat" />
      <p role="status">
        {{
          !enough
            ? 'Il faut être au moins deux.'
            : store.isHost
              ? `Vous êtes ${snapshot.members.length}. On distribue ?`
              : 'L’hôte va lancer la partie.'
        }}
      </p>
      <button
        v-if="store.isHost"
        type="button"
        class="btn btn-main"
        :disabled="!enough || store.pending || !store.connected"
        @click="store.start()"
      >
        Lancer la partie
      </button>
    </div>
  </main>
</template>

<style scoped>
.top {
  padding-top: max(16px, env(safe-area-inset-top));
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px 28px;
  margin: 22px 0 34px;
}
h1 span {
  display: block;
  margin-bottom: 4px;
  color: var(--on-wall-muted);
  font-size: 1.1rem;
  font-weight: 650;
  letter-spacing: 0;
}
h1 strong {
  color: var(--light);
  font-size: clamp(3.2rem, 9vw, 5rem);
  letter-spacing: 0.04em;
  line-height: 1;
  user-select: all;
}
.btn.invite {
  background: var(--paper) !important;
  color: var(--ink);
}
ul {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 20px 18px;
  padding-bottom: 46px;
}
li {
  display: grid;
  justify-items: center;
  align-content: start;
  text-align: center;
  line-height: 1.35;
}
li strong {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
li span {
  color: var(--on-wall-muted);
  font-size: 0.95rem;
}
.action {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-block: 32px max(32px, env(safe-area-inset-bottom));
}
.action p {
  font-size: 1.25rem;
  font-weight: 650;
}
.action .btn {
  min-width: 220px;
  font-size: 1.1rem;
}
.cat {
  position: absolute;
  right: 20px;
  bottom: calc(100% + 18px);
  width: 72px;
}
@media (max-width: 900px) {
  ul {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px 14px;
  }
  .cat {
    display: none;
  }
}
@media (max-width: 480px) {
  header {
    margin: 14px 0 20px;
  }
  ul {
    gap: 12px 10px;
    padding-bottom: 28px;
  }
  li {
    font-size: 0.9rem;
  }
  li span {
    font-size: 0.875rem;
  }
  .action .btn {
    width: 100%;
  }
}
</style>
