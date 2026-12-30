<script setup lang="ts">
import { computed } from 'vue';
import type { Play, PlayerId } from '@president/shared';
import { useGameStore } from '../stores/game';
import { FORMAT_LABELS } from '../lib/describe';
import PlayingCard from './PlayingCard.vue';

const store = useGameStore();
const game = computed(() => store.game!);
/** Position d'un joueur par rapport au centre du tapis : les cartes partent de chez lui et y reviennent. */
const props = defineProps<{ seatOffset: (id: PlayerId | null) => { x: number; y: number } }>();

/** The live trick, or the trick that was just cleared while it is shown one last time. */
const pile = computed(() => {
  const trick = game.value.trick;
  if (trick)
    return {
      key: `trick-${trick.plays[0]?.cards[0]?.id ?? ''}-${trick.plays[0]?.playerId ?? ''}`,
      plays: trick.plays,
      cleared: null,
      leaderId: null,
    };
  if (store.cleared)
    return {
      key: `cleared-${store.cleared.id}`,
      plays: store.cleared.plays,
      cleared: store.cleared.reason,
      leaderId: store.cleared.leaderId,
    };
  return null;
});
const visiblePlays = computed(() => pile.value?.plays.slice(-4) ?? []);
const last = computed(() => visiblePlays.value.at(-1));

/** Stable small tilt per play, so the pile looks hand-thrown rather than stacked by a robot. */
function tilt(play: Play): number {
  const id = play.cards[0]?.id ?? '';
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return (h % 17) - 8;
}

function flyFrom(play: Play): Record<string, string> {
  const { x, y } = props.seatOffset(play.playerId);
  return {
    '--from-x': `${x}px`,
    '--from-y': `${y}px`,
    '--from-r': `${x > 0 ? 25 : -25}deg`,
    '--rest-r': `${tilt(play)}deg`,
  };
}
const sweepTo = computed(() => {
  const { x, y } = props.seatOffset(pile.value?.leaderId ?? null);
  return { '--to-x': `${x}px`, '--to-y': `${y}px` };
});
const CLEAR_LABELS = {
  two: 'Le 2 remporte le pli',
  square: 'Carré !',
  allPassed: 'Tout le monde a passé',
  presidentOut: 'Le Président est sorti',
} as const;
</script>

<template>
  <div class="pile" aria-live="polite">
    <Transition name="sweep" mode="out-in">
      <div v-if="pile" :key="pile.key" class="trick" :style="sweepTo">
        <div class="cards">
          <div
            v-for="(play, i) in visiblePlays"
            :key="play.cards.map((c) => c.id).join('+')"
            class="play"
            :class="{ under: i < visiblePlays.length - 1 }"
            :style="flyFrom(play)"
          >
            <PlayingCard v-for="card in play.cards" :key="card.id" :card="card" />
          </div>
        </div>
        <p v-if="pile.cleared" class="cleared">{{ CLEAR_LABELS[pile.cleared] }}</p>
        <p v-else-if="game.trick && last">
          <strong data-testid="trick-author">{{
            last.playerId === store.selfId ? 'Vous' : store.nameOf(last.playerId)
          }}</strong
          >, {{ FORMAT_LABELS[game.trick.format] }}.
          <strong v-if="game.trick.sameRankRequired" class="same">Même carte ou passe</strong>
        </p>
      </div>
      <div v-else key="empty" class="empty">
        <p class="new">Nouveau pli</p>
        <p>{{ store.isMyTurn ? 'À vous de l’ouvrir.' : `${store.nameOf(game.turn)} l’ouvre.` }}</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.pile {
  display: grid;
  place-items: center;
  text-align: center;
}
.trick {
  display: grid;
  justify-items: center;
  gap: 14px;
}
.cards {
  position: relative;
  display: grid;
  place-items: center;
  height: calc(var(--card-w) * 1.6);
}
.play {
  grid-area: 1 / 1;
  display: flex;
  animation: fly-in 0.5s cubic-bezier(0.18, 0.9, 0.25, 1.05) both;
}
.play > * + * {
  margin-left: calc(var(--card-w) * -0.42);
}
.under {
  filter: brightness(0.86);
}
p {
  min-height: 1.5em;
  font-size: 1.05rem;
}
.same {
  color: var(--gold);
}
.cleared,
.new {
  color: var(--light);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.empty {
  display: grid;
  place-content: center;
  min-height: calc(var(--card-w) * 1.6 + 38px);
}

@keyframes fly-in {
  0% {
    opacity: 0;
    transform: translate(var(--from-x, 0), var(--from-y, 120px)) rotate(var(--from-r, -20deg))
      scale(0.5);
  }
  60% {
    opacity: 1;
  }
  100% {
    transform: rotate(var(--rest-r, 0deg));
  }
}
/* Le pli gagné part vers celui qui prend la main. */
.sweep-leave-active {
  transition:
    transform 0.6s cubic-bezier(0.55, 0, 0.7, 0.3),
    opacity 0.55s ease 0.06s;
}
.sweep-leave-to {
  opacity: 0;
  transform: translate(var(--to-x, 0), var(--to-y, -40px)) scale(0.35) rotate(12deg);
}
.sweep-enter-active {
  transition: opacity 0.2s;
}
.sweep-enter-from {
  opacity: 0;
}
@media (max-height: 720px) and (max-width: 760px), (max-height: 500px) {
  .trick {
    gap: 6px;
  }
  .empty {
    min-height: calc(var(--card-w) * 1.6 + 30px);
  }
}
</style>
