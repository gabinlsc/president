<script setup lang="ts">
import { computed } from 'vue';
import type { MemberView, PublicSeat } from '@president/shared';
import type { Animal } from '../lib/animals';
import { placeLabel, roleLabel } from '../lib/describe';
import type { SeatAction } from '../stores/game';
import PlayingCard from './PlayingCard.vue';
import PortraitFrame from './PortraitFrame.vue';

const props = defineProps<{
  seat: PublicSeat;
  member: MemberView | undefined;
  animal: Animal;
  active: boolean;
  action: SeatAction | undefined;
}>();

const status = computed(() => {
  const { seat, member } = props;
  if (seat.penalized) return 'Puni par le 2';
  if (seat.status === 'finished') return seat.place ? `Sorti ${placeLabel(seat.place)}` : 'Sorti';
  if (seat.status === 'passed') return 'A passé';
  if (!member?.isBot && !member?.connected) return 'Absent';
  return '';
});
const dimmed = computed(
  () => !props.active && (props.seat.status === 'finished' || props.seat.status === 'passed'),
);
const ACTIONS = { cut: 'Coupe !', pass: 'Passe', out: 'Terminé !' } as const;
</script>

<template>
  <div
    class="seat"
    :class="{ active, dimmed }"
    :data-testid="`seat-${seat.id}`"
    :data-cards="seat.cardCount"
    :aria-current="active ? 'true' : undefined"
  >
    <div class="frame">
      <PortraitFrame :animal="animal" :role="seat.role" :lit="active" />
      <!-- ce que ce joueur vient de faire -->
      <Transition name="fade">
        <span
          v-if="action && action.kind !== 'play'"
          :key="action.id"
          class="action"
          :class="action.kind"
          :data-testid="`seat-action-${seat.id}`"
          :data-kind="action.kind"
          >{{ ACTIONS[action.kind] }}</span
        >
      </Transition>
      <span v-if="seat.cardCount" class="cards" :title="`${seat.cardCount} cartes`">
        <PlayingCard class="back" />
        <b
          >{{ seat.cardCount
          }}<span class="hidden"> carte{{ seat.cardCount > 1 ? 's' : '' }}</span></b
        >
      </span>
    </div>
    <strong class="name">{{ seat.name }}</strong>
    <span v-if="status || seat.role !== 'neutral'" class="note">{{
      status || roleLabel(seat.role)
    }}</span>
  </div>
</template>

<style scoped>
.seat {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  text-align: center;
  line-height: 1.3;
}
.frame {
  position: relative;
  width: 100%;
  transition: opacity 0.3s;
}
.dimmed .frame :deep(.portrait) {
  opacity: 0.45;
}
.name {
  max-width: 100%;
  padding: 1px 8px;
  overflow: hidden;
  border-radius: 4px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.active .name {
  background: var(--light);
  color: var(--ink);
}
.note {
  color: var(--on-wall-muted);
  font-size: 0.9rem;
}
/* Combien de cartes il lui reste : une carte de dos, au coin du cadre. */
.cards {
  position: absolute;
  right: -6%;
  bottom: 6%;
  width: 36%;
}
.back {
  --card-w: 100%;
  rotate: 8deg;
}
.cards b {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  color: #fff;
  font-size: clamp(1rem, 1.5vw, 1.3rem);
  font-weight: 800;
}
.cards b::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
}
.cards .back::after {
  content: '';
  position: absolute;
  inset: 22% 8%;
  border-radius: 4px;
  background: #7a2331;
}
.hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.action {
  position: absolute;
  z-index: 3;
  top: 82%;
  left: 40%;
  translate: -50% -50%;
  padding: 4px 12px;
  border-radius: var(--radius);
  background: var(--paper);
  color: var(--ink);
  font-weight: 750;
  white-space: nowrap;
}
.action.cut,
.action.out {
  background: var(--gold);
}
@media (max-width: 600px) {
  .seat {
    font-size: 0.875rem;
  }
  .name {
    padding-inline: 4px;
  }
  .note {
    font-size: 0.8125rem;
  }
  .action {
    padding: 3px 7px;
  }
  .cards {
    width: 42%;
  }
}
@media (max-width: 760px) and (max-height: 720px), (max-height: 500px) {
  .note {
    display: none;
  }
  .seat {
    font-size: 0.8125rem;
  }
}
</style>
