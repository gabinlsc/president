<script setup lang="ts">
import { computed, useId } from 'vue';
import type { Role } from '@president/shared';
import type { Animal } from '../lib/animals';

/** Un tableau au mur : l'animal en queue-de-pie, et ce que son rang lui vaut. */
const props = withDefaults(defineProps<{ animal?: Animal | null; role?: Role; lit?: boolean }>(), {
  animal: null,
  role: 'neutral',
  lit: false,
});
const id = useId();
const tilt = computed(() => ({ trouduc: 9, 'vice-trouduc': -3.5 })[props.role as string] ?? 0);
</script>

<template>
  <svg class="portrait" viewBox="-4 -30 128 180" aria-hidden="true">
    <defs>
      <clipPath :id="`${id}-c`"><rect x="10" y="12" width="100" height="120" /></clipPath>
      <clipPath :id="`${id}-b`"><path d="M4 122C6 96 26 85 50 85s44 11 46 37Z" /></clipPath>
    </defs>
    <!-- la lampe du tableau : allumée quand c'est à lui -->
    <g v-if="animal">
      <path fill="#9A6C22" d="M57 -20h6V2h-6z" />
      <path v-if="lit" fill="#FFE9B8" fill-opacity=".22" d="M30 -14H90L132 150H-12Z" />
      <rect x="28" y="-26" width="64" height="9" rx="4.5" :fill="lit ? '#FFE9B8' : '#9A6C22'" />
    </g>
    <g class="hung" :style="{ transform: `rotate(${tilt}deg)` }">
      <path
        v-if="role === 'president'"
        fill="#E2B04E"
        d="M32 2C36 -10 48 -6 50 -14Q60 -22 70 -14C72 -6 84 -10 88 2Z"
      />
      <rect width="120" height="144" rx="3" fill="#E2B04E" />
      <path fill="#F6D893" d="M0 3Q0 0 3 0H117L111 5H5V139L0 142Z" />
      <rect x="7" y="9" width="106" height="126" fill="#8C6120" />
      <template v-if="animal">
        <rect x="10" y="12" width="100" height="120" :fill="animal.wall" />
        <g :clip-path="`url(#${id}-c)`">
          <g transform="translate(10 12)">
            <path fill="#1B2036" d="M4 122C6 96 26 85 50 85s44 11 46 37Z" />
            <path fill="#fff" d="M35 86Q50 80 65 86L50 116Z" />
            <g
              v-if="role === 'president'"
              :clip-path="`url(#${id}-b)`"
              fill="none"
              stroke-width="8"
            >
              <path stroke="#2447D6" d="M12 78L88 130" />
              <path stroke="#fff" d="M7.5 84.6L83.5 136.6" />
              <path stroke="#D0392B" d="M3 91.2L79 143.2" />
            </g>
            <g v-else-if="role === 'vice-president'">
              <path fill="#2447D6" d="M22 96h9v10h-9z" />
              <circle cx="26.500" cy="110" r="6" fill="#E2B04E" />
            </g>
            <!-- eslint-disable-next-line vue/no-v-html : dessins écrits dans lib/animals.ts -->
            <g v-html="animal.head" />
            <path :fill="animal.tie" d="M50 95L37 88V102ZM50 95L63 88V102Z" />
          </g>
        </g>
        <path v-if="!lit" fill="#16213F" fill-opacity=".12" d="M10 12H110V132H10Z" />
        <!-- le bonnet dépasse du cadre -->
        <g v-if="role === 'trouduc'" transform="translate(10 4)">
          <path fill="#FBF4E6" d="M50 -16L31 29Q50 37 69 29Z" />
          <path fill="#D0392B" d="M34.500 21L31 29Q50 37 69 29L65.500 21Q50 28 34.500 21Z" />
        </g>
      </template>
      <rect v-else x="10" y="12" width="100" height="120" fill="#551522" />
    </g>
  </svg>
</template>

<style scoped>
.portrait {
  display: block;
  width: 100%;
  overflow: visible;
}
.hung {
  transform-origin: 60px 0;
  transition: transform 0.6s cubic-bezier(0.3, 1.8, 0.5, 1);
}
</style>
