<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useGameStore } from '../stores/game';
import { cardName, ofCard, roleLabel } from '../lib/describe';
import PlayingCard from './PlayingCard.vue';

const store = useGameStore();
const game = computed(() => store.game!);
const playable = computed(() => new Set(game.value.legalPlays.flat()));
const reserved = computed(() => new Set(game.value.exchange?.reserved ?? []));
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

const hint = computed(() => {
  const g = game.value;
  if (g.phase === 'dealing') return 'Distribution en cours…';
  if (g.phase === 'exchanging') {
    const ex = g.exchange;
    if (!ex)
      return `Vous n’échangez rien cette manche. ${plural(g.pendingExchanges, 'choix')} en attente.`;
    const partner = store.nameOf(ex.partnerId);
    if (ex.forced)
      return `Vos ${plural(ex.give, 'meilleure carte')} partent automatiquement vers ${partner}.`;
    if (ex.submitted)
      return 'Choix validé. Les cartes changent de main dès que tout le monde est prêt.';
    return `Choisissez ${plural(ex.give, 'carte')} à donner à ${partner}.`;
  }
  if (g.phase !== 'playing') return '';
  if (store.self?.status === 'finished') return 'Vous avez terminé cette manche.';
  if (!store.isMyTurn)
    return g.legalPlays.length ? 'Vous pouvez couper : complétez le carré, même hors tour !' : '';
  if (!g.trick) return 'La table est à vous : ouvrez le pli.';
  if (g.trick.sameRankRequired)
    return `Même carte obligatoire : ${cardName(g.trick.rank)}, ou passez.`;
  if (!g.legalPlays.length) return 'Aucune carte possible : passez.';
  const what = ['une carte', 'une paire', 'un triple'][g.trick.format - 1];
  return `Jouez ${what} à partir ${ofCard(g.trick.rank)}, ou passez.`;
});

/**
 * La main tient toujours dans l'écran : les cartes se resserrent, et passent sur plusieurs rangées
 * quand il n'en resterait plus assez de visible pour lire la valeur et la toucher.
 */
const MIN_STEP = 27;
const handEl = ref<HTMLElement | null>(null);
const width = ref(360);
const cardWidth = ref(70);
let observer: ResizeObserver | null = null;
onMounted(() => {
  const measure = () => {
    if (!handEl.value) return;
    width.value = handEl.value.clientWidth;
    cardWidth.value = parseFloat(getComputedStyle(handEl.value).getPropertyValue('--w')) || 70;
  };
  measure();
  observer = new ResizeObserver(measure);
  if (handEl.value) observer.observe(handEl.value);
});
onBeforeUnmount(() => observer?.disconnect());

const rows = computed(() => {
  const cards = game.value.hand;
  const perRow = Math.max(4, Math.floor((width.value - cardWidth.value) / MIN_STEP) + 1);
  const count = Math.max(1, Math.ceil(cards.length / perRow));
  const size = Math.ceil(cards.length / count);
  return Array.from({ length: count }, (_, r) => cards.slice(r * size, (r + 1) * size));
});
const step = computed(() => {
  const longest = Math.max(...rows.value.map((r) => r.length), 2);
  // Les bouts de l'éventail penchent : on leur garde un peu de marge.
  const room = width.value - cardWidth.value - (rows.value.length > 1 ? 0 : 22);
  return Math.min(cardWidth.value * 0.66, room / (longest - 1));
});
/** Une seule rangée : un léger éventail. Plusieurs : des lignes droites, plus lisibles. */
function tilt(i: number, length: number): Record<string, string> {
  if (rows.value.length > 1) return {};
  const d = i - (length - 1) / 2;
  const angle = Math.min(2.6, 16 / Math.max(length, 1));
  // Les bouts descendent un peu, jamais assez pour sortir de l'écran.
  const drop = (d / (length / 2)) ** 2 * Math.min(12, length * 1.4);
  return { transform: `translateY(${drop}px) rotate(${d * angle}deg)` };
}

const turnLabel = computed(() => {
  const g = game.value;
  if (g.phase === 'exchanging') return 'Échanges';
  if (g.phase === 'dealing') return 'Distribution';
  if (store.self?.status === 'finished') return 'Terminé';
  return store.isMyTurn ? 'À vous de jouer' : `Au tour de ${store.nameOf(g.turn)}`;
});
</script>

<template>
  <section class="me" :class="{ mine: store.isMyTurn }" aria-label="Votre main">
    <div class="bar">
      <div class="say">
        <p class="turn" data-testid="turn" :data-mine="store.isMyTurn" role="status">
          {{ turnLabel }}
        </p>
        <p class="hint" data-testid="hint" aria-live="polite">{{ hint }}</p>
      </div>
      <div class="buttons">
        <button
          v-if="store.selected.length"
          type="button"
          class="clear"
          @click="store.selected = []"
        >
          Effacer
        </button>
        <button
          v-if="game.phase === 'playing' && store.self?.status !== 'finished'"
          type="button"
          class="btn"
          :class="{ cut: store.availableCut }"
          title="S’active dès que vous pouvez fermer un carré, à votre tour ou hors tour."
          :disabled="!store.availableCut || store.pending || !store.connected"
          data-testid="cut"
          @click="store.cut()"
        >
          Couper
        </button>
        <button
          v-if="
            game.phase === 'exchanging' &&
            game.exchange &&
            !game.exchange.forced &&
            !game.exchange.submitted
          "
          type="button"
          class="btn btn-main"
          :disabled="!store.canExchange || store.pending || !store.connected"
          @click="store.exchange()"
        >
          Donner mes cartes
        </button>
        <template v-else-if="game.phase === 'playing' && store.self?.status !== 'finished'">
          <button
            type="button"
            class="btn"
            :disabled="!store.canPass || store.pending || !store.connected"
            @click="store.pass()"
          >
            Passer
          </button>
          <button
            type="button"
            class="btn btn-main"
            :disabled="!store.canPlay || store.pending || !store.connected"
            @click="store.play()"
          >
            {{ store.isCut ? 'Couper le carré' : 'Jouer' }}
          </button>
        </template>
      </div>
    </div>

    <div
      ref="handEl"
      :key="`round-${game.round}`"
      class="hand"
      data-testid="hand"
      :style="{ '--step': `${step}px` }"
    >
      <div v-for="(row, r) in rows" :key="r" class="row">
        <span v-for="(card, i) in row" :key="card.id" class="slot" :style="tilt(i, row.length)">
          <PlayingCard
            :card="card"
            :style="{ '--i': i + r * row.length }"
            interactive
            class="dealt"
            :selected="store.selected.includes(card.id)"
            :playable="game.phase !== 'playing' || playable.has(card.id)"
            :class="{ reserved: reserved.has(card.id), waiting: !store.isMyTurn }"
            @select="store.toggle(card.id)"
          />
        </span>
      </div>
    </div>
    <p class="self">
      <strong data-testid="self-name">{{ store.self?.name }}</strong>
      <span v-if="store.self && store.self.role !== 'neutral'">{{
        roleLabel(store.self.role)
      }}</span>
    </p>
  </section>
</template>

<style scoped>
.me {
  width: min(1240px, 100%);
  margin: 0 auto;
  padding: 0 24px max(10px, env(safe-area-inset-bottom));
}
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 20px;
  min-height: 56px;
}
.turn {
  color: var(--on-cloth-muted);
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.25;
}
.mine .turn {
  color: var(--light);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.hint {
  line-height: 1.35;
}
.buttons {
  display: flex;
  gap: 8px;
}
.buttons .btn {
  min-width: 104px;
}
.clear {
  min-height: 48px;
  padding: 0 8px;
  border: 0;
  background: none;
  font-weight: 650;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.cut,
.btn.cut:hover:not(:disabled) {
  background: #d0392b;
  color: #fff;
  animation: cut-ready 0.5s 2;
}

.hand {
  --w: var(--card-w);
  position: relative;
  padding: 30px 0 14px;
  min-height: calc(var(--w) * 1.5 + 44px);
}
.row {
  display: flex;
  justify-content: center;
}
.row + .row {
  position: relative;
  margin-top: calc(var(--w) * -0.72);
}
.slot {
  flex: none;
  width: var(--step);
  transform-origin: 50% 160%;
}
.slot:last-child {
  width: var(--w);
}
.slot > * {
  --card-w: var(--w);
}
/* Hors de votre tour, la main reste nette. */
.waiting.dimmed {
  filter: none;
}
.reserved {
  box-shadow: 0 0 0 4px var(--gold);
}
.dealt {
  animation: deal-in 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
  animation-delay: calc(var(--i, 0) * 35ms);
}
.self {
  display: flex;
  justify-content: center;
  gap: 12px;
  color: var(--on-cloth-muted);
}
.self strong {
  color: var(--on-cloth);
}

@keyframes deal-in {
  from {
    opacity: 0;
    transform: translateY(-40vh) rotate(-14deg) scale(0.6);
  }
}
@keyframes cut-ready {
  25% {
    rotate: -3deg;
  }
  75% {
    rotate: 3deg;
  }
}

@media (max-width: 760px) {
  .me {
    padding-inline: 12px;
  }
  .say {
    flex: 1 1 100%;
    min-height: 3.4em;
    text-align: center;
  }
  .mine .turn {
    font-size: 1.3rem;
  }
  .buttons {
    width: 100%;
  }
  .buttons .btn {
    flex: 1;
    min-width: 0;
    padding-inline: 8px;
  }
  .hand {
    padding-top: 26px;
  }
}
@media (max-width: 760px) and (max-height: 720px) {
  .say {
    min-height: 2.9em;
  }
  .hand {
    padding: 20px 0 8px;
    min-height: 0;
  }
  .self {
    display: none;
  }
}
@media (min-width: 600px) and (max-height: 500px) {
  .me {
    padding-inline: 16px;
  }
  .bar {
    flex-wrap: nowrap;
    min-height: 48px;
  }
  .say {
    flex: 1;
    min-height: 0;
    font-size: 0.875rem;
    text-align: left;
  }
  .mine .turn {
    font-size: 1.1rem;
  }
  .buttons {
    width: auto;
  }
  .buttons .btn {
    min-width: 78px;
    padding-inline: 10px;
  }
  .hand {
    padding: 22px 0 4px;
    min-height: 0;
  }
  .self {
    display: none;
  }
}
</style>
