<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '../stores/game';
import { assignAnimals } from '../lib/animals';
import { roleLabel } from '../lib/describe';
import PortraitFrame from './PortraitFrame.vue';
import SalonCat from './SalonCat.vue';
import TopBar from './TopBar.vue';

const store = useGameStore();
const game = computed(() => store.game!);
const standings = computed(() => {
  const members = store.snapshot?.members ?? [];
  const animals = assignAnimals(members.map((m) => m.name));
  return game.value.ranking.flatMap((id) => {
    const seat = game.value.seats.find((s) => s.id === id);
    if (!seat) return [];
    const animal = animals[members.findIndex((m) => m.id === id)] ?? assignAnimals([seat.name])[0]!;
    return [{ ...seat, animal }];
  });
});
const mine = computed(() => standings.value.find((s) => s.id === store.selfId)?.role);
const title = computed(() => {
  const first = standings.value[0];
  if (mine.value === 'president') return 'Vous voilà Président';
  return `${first?.name ?? ''} est Président`;
});
const comment = computed(() => {
  if (mine.value === 'president') return 'L’écharpe vous va bien.';
  if (mine.value === 'trouduc') return 'Quant à vous, on a accroché votre portrait… comme on a pu.';
  return mine.value && mine.value !== 'neutral' ? `Vous êtes ${roleLabel(mine.value)}.` : '';
});
</script>

<template>
  <div class="wall on-wall">
    <div class="inner top">
      <TopBar />
      <section data-testid="results">
        <h1>{{ title }}</h1>
        <p v-if="comment">{{ comment }}</p>
        <ol :style="{ '--n': standings.length - 1 }">
          <li
            v-for="(seat, i) in standings"
            :key="seat.id"
            :style="{ '--i': i }"
            data-testid="standing"
          >
            <PortraitFrame :animal="seat.animal" :role="seat.role" :lit="i === 0" />
            <strong>{{ seat.name }}</strong>
            <span>{{ roleLabel(seat.role) }}</span>
            <span v-if="seat.penalized" class="penalty">fini sur un 2</span>
          </li>
        </ol>
      </section>
    </div>
  </div>
  <main class="cloth">
    <div class="inner action">
      <SalonCat v-if="standings.length < 7" class="cat" />
      <p>
        {{
          store.isHost
            ? 'À la prochaine manche, le Trou du cul donnera ses deux meilleures cartes.'
            : 'L’hôte peut lancer la prochaine manche.'
        }}
      </p>
      <button
        v-if="store.isHost"
        type="button"
        class="btn btn-main"
        :disabled="store.pending || !store.connected"
        @click="store.nextRound()"
      >
        Manche suivante
      </button>
    </div>
  </main>
</template>

<style scoped>
.top {
  padding-top: max(16px, env(safe-area-inset-top));
}
section {
  padding: 18px 0 48px;
  text-align: center;
}
h1 {
  color: var(--light);
  font-size: clamp(2.4rem, 6.4vw, 4.6rem);
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}
section > p {
  margin-top: 8px;
  font-size: 1.15rem;
}
ol {
  display: grid;
  grid-template-columns: minmax(0, 210px) repeat(var(--n), minmax(0, 116px));
  justify-content: center;
  align-items: end;
  gap: 20px clamp(12px, 2.4vw, 30px);
  margin-top: 22px;
}
/* Les cadres sont accrochés un par un, du dernier au premier. */
li {
  display: grid;
  justify-items: center;
  line-height: 1.35;
  animation: hang 0.45s cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
  animation-delay: calc((var(--n) - var(--i)) * 110ms);
}
li:first-child {
  font-size: 1.25rem;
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
li .penalty {
  color: var(--light);
}
@keyframes hang {
  from {
    opacity: 0;
    transform: translateY(-40px);
  }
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
  max-width: 52ch;
  font-size: 1.1rem;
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
  ol {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    max-width: 460px;
    align-items: start;
    margin-inline: auto;
    gap: 14px 10px;
  }
  li {
    grid-column: span 4;
    padding-inline: 8px;
  }
  li:first-child {
    grid-column: 4 / span 6;
  }
  /* dernière rangée incomplète : on la recentre */
  li:last-child:nth-child(3n + 2) {
    grid-column: 5 / span 4;
  }
  li:nth-last-child(2):nth-child(3n + 2) {
    grid-column: 3 / span 4;
  }
  .cat {
    display: none;
  }
}
@media (max-width: 480px) {
  .action .btn {
    width: 100%;
  }
}
</style>
