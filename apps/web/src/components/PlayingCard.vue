<script setup lang="ts">
import { computed, useId } from 'vue';
import { QUEEN_OF_SPADES, SUIT_NAMES, rankLabel, type Card } from '@president/shared';
import { FOX, HEN, LION } from '../lib/animals';
import { SUIT_PATHS } from '../lib/suits';

const props = withDefaults(
  defineProps<{
    card?: Card | null;
    selected?: boolean;
    interactive?: boolean;
    playable?: boolean;
  }>(),
  { card: null, selected: false, interactive: false, playable: true },
);
defineEmits<{ select: [] }>();

const id = useId();
const red = computed(() => props.card?.suit === 'hearts' || props.card?.suit === 'diamonds');
const ink = computed(() => (red.value ? '#C22F26' : '#16213F'));
const label = computed(() =>
  props.card ? `${rankLabel(props.card.rank)} de ${SUIT_NAMES[props.card.suit]}` : 'Carte cachée',
);
/** Valet, Dame et Roi : le renard, la poule et le lion. */
const court = computed(() => ({ 11: FOX, 12: HEN, 13: LION })[props.card?.rank as number] ?? null);
</script>

<template>
  <component
    :is="interactive ? 'button' : 'div'"
    :type="interactive ? 'button' : undefined"
    :aria-pressed="interactive ? selected : undefined"
    :aria-label="card ? label : undefined"
    :aria-hidden="card ? undefined : true"
    :data-card="card?.id"
    :data-rank="card?.rank"
    :data-suit="card?.suit"
    :data-playable="interactive ? playable : undefined"
    class="card"
    :class="{ interactive, selected, dimmed: interactive && !playable && !selected }"
    @click="interactive && $emit('select')"
  >
    <svg v-if="card" viewBox="0 0 100 150" aria-hidden="true">
      <!-- Le 2, la plus forte carte, est dorée. -->
      <rect width="100" height="150" rx="9" :fill="card.rank === 15 ? '#F4CB62' : '#FFFDF8'" />
      <text
        x="8"
        y="40"
        font-size="42"
        font-weight="800"
        :textLength="card.rank === 10 ? 40 : undefined"
        lengthAdjust="spacingAndGlyphs"
        :fill="ink"
      >
        {{ rankLabel(card.rank) }}
      </text>
      <path :fill="ink" :d="SUIT_PATHS[card.suit]" transform="translate(8 48) scale(1.15)" />
      <template v-if="court">
        <clipPath :id="id"><path d="M100 60V141Q100 150 91 150H20V88Q20 60 60 60Z" /></clipPath>
        <g :clip-path="`url(#${id})`">
          <rect x="20" y="60" width="80" height="90" :fill="red ? '#F3D9D3' : '#D5DBEA'" />
          <g transform="translate(22 72) scale(.76)">
            <path :fill="ink" d="M4 122C6 96 26 85 50 85s44 11 46 37Z" />
            <!-- eslint-disable-next-line vue/no-v-html : dessins écrits dans lib/animals.ts -->
            <g v-html="court.head" />
            <path
              v-if="card.rank === 13"
              fill="#E2B04E"
              d="M30 22L26 -4L40 8L50 -10L60 8L74 -4L70 22Z"
            />
            <path
              v-else-if="card.rank === 11"
              :fill="ink"
              d="M24 30C18 8 40 2 60 8C80 12 80 24 76 30Q50 18 24 30Z"
            />
            <path fill="#E2B04E" d="M50 96L38 89V103ZM50 96L62 89V103Z" />
          </g>
        </g>
      </template>
      <path
        v-else
        :fill="ink"
        :d="SUIT_PATHS[card.suit]"
        transform="translate(36 84) scale(2.300)"
      />
      <!-- La Dame de pique retourne le sens du jeu. -->
      <g v-if="card.id === QUEEN_OF_SPADES" fill="#C22F26" transform="translate(56 16)">
        <path d="M0 6H22V0L36 9L22 18V12H0ZM36 26H14V20L0 29L14 38V32H36Z" />
      </g>
    </svg>
    <svg v-else viewBox="0 0 100 150">
      <pattern :id="id" width="20" height="20" patternUnits="userSpaceOnUse" x="10" y="5">
        <path fill="none" stroke="#E2B04E" stroke-width="2.400" d="M10 0L20 10L10 20L0 10Z" />
        <circle cx="10" cy="10" r="2" fill="#E2B04E" />
      </pattern>
      <rect width="100" height="150" rx="9" fill="#FFFDF8" />
      <rect x="6" y="6" width="88" height="138" rx="5" fill="#7A2331" />
      <rect x="6" y="6" width="88" height="138" rx="5" :fill="`url(#${id})`" />
    </svg>
  </component>
</template>

<style scoped>
.card {
  position: relative;
  display: block;
  flex: none;
  width: var(--card-w, 84px);
  aspect-ratio: 2 / 3;
  padding: 0;
  border: 0;
  border-radius: 9% / 6%;
  background: none;
  box-shadow: 0 0 0 1px rgb(13 25 38 / 0.3);
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
.card svg {
  display: block;
  width: 100%;
  height: 100%;
}
.interactive {
  cursor: pointer;
  transition: translate 0.15s;
}
.dimmed {
  filter: brightness(0.66) saturate(0.6);
}
.selected {
  translate: 0 -24px;
  box-shadow: 0 0 0 4px var(--gold);
}
@media (hover: hover) {
  .interactive:hover:not(.selected) {
    translate: 0 -10px;
  }
  /* la carte levée garde le pointeur, même survolée par le bas */
  .interactive:hover::after {
    content: '';
    position: absolute;
    inset: 100% 0 -12px;
  }
}
</style>
