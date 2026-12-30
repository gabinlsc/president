<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PlayerId } from '@president/shared';
import { useGameStore } from '../stores/game';
import { assignAnimals } from '../lib/animals';
import ActivityFeed from './ActivityFeed.vue';
import HandPanel from './HandPanel.vue';
import PlayerSeat from './PlayerSeat.vue';
import SalonCat from './SalonCat.vue';
import TopBar from './TopBar.vue';
import TrickPile from './TrickPile.vue';

const store = useGameStore();
const game = computed(() => store.game!);
const members = computed(() => store.snapshot?.members ?? []);

/** Les adversaires dans l'ordre du jeu, à partir de votre voisin, de gauche à droite sur le mur. */
const opponents = computed(() => {
  const seats = game.value.seats;
  const start = seats.findIndex((s) => s.id === store.selfId);
  return seats.slice(start + 1).concat(seats.slice(0, Math.max(start, 0)));
});
const animals = computed(() => {
  const list = assignAnimals(members.value.map((m) => m.name));
  return new Map(members.value.map((m, i) => [m.id, list[i]!]));
});
/** Un joueur parti garde son portrait : on le redessine d'après son nom. */
const animalOf = (id: PlayerId, name: string) => animals.value.get(id) ?? assignAnimals([name])[0]!;

const wall = ref<HTMLElement | null>(null);
const table = ref<HTMLElement | null>(null);
/** Écart en pixels entre le centre du tapis et le portrait d'un joueur (en bas pour vous). */
function seatOffset(id: PlayerId | null): { x: number; y: number } {
  const felt = table.value?.getBoundingClientRect();
  if (!felt) return { x: 0, y: 160 };
  const seat = wall.value?.querySelector(`[data-testid="seat-${id}"]`)?.getBoundingClientRect();
  if (!seat) return { x: 0, y: felt.height * 0.8 };
  return {
    x: seat.left + seat.width / 2 - (felt.left + felt.width / 2),
    y: seat.top + seat.height / 2 - (felt.top + felt.height / 2),
  };
}
</script>

<template>
  <div class="screen">
    <div ref="wall" class="wall on-wall">
      <TopBar />
      <div
        class="opponents"
        :class="{ many: opponents.length > 4 }"
        :style="{ '--n': opponents.length, '--half': Math.ceil(opponents.length / 2) }"
        role="group"
        aria-label="Adversaires"
      >
        <PlayerSeat
          v-for="seat in opponents"
          :key="seat.id"
          :seat="seat"
          :member="members.find((m) => m.id === seat.id)"
          :animal="animalOf(seat.id, seat.name)"
          :active="game.phase === 'playing' && game.turn === seat.id"
          :action="store.seatActions[seat.id]"
        />
      </div>
    </div>

    <main class="cloth">
      <SalonCat class="cat" />
      <div
        ref="table"
        class="table"
        data-testid="table"
        :data-phase="game.phase"
        :data-format="game.trick?.format ?? 0"
        :data-rank="game.trick?.rank ?? 0"
        :data-same="game.trick?.sameRankRequired ?? false"
      >
        <ActivityFeed class="feed" />
        <TrickPile :seat-offset="seatOffset" />
        <p class="round" data-testid="direction">
          <span>Manche {{ game.round }}</span>
          <span class="direction">
            <svg viewBox="0 0 48 24" aria-hidden="true" :class="{ reversed: game.isReversed }">
              <path fill="none" stroke="currentColor" stroke-width="4" d="M3 18Q20 2 38 12" />
              <path fill="currentColor" d="M34 2L47 16L29 19Z" />
            </svg>
            <span>{{ game.isReversed ? 'Sens inversé' : 'Sens normal' }}</span>
          </span>
        </p>
      </div>
      <HandPanel />
    </main>
  </div>
</template>

<style scoped>
.screen {
  --card-w: clamp(62px, 9vw, 100px);
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.wall {
  padding: max(10px, env(safe-area-inset-top)) 20px 14px;
}
.opponents {
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 118px));
  justify-content: center;
  gap: 12px clamp(18px, 3.6vw, 56px);
}
.cat {
  position: absolute;
  right: 3%;
  bottom: calc(100% + 14px);
  width: 74px;
}
.table {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 24px;
  width: min(1240px, 100%);
  margin: 0 auto;
  padding: 18px 24px;
}
.round {
  display: grid;
  gap: 4px;
  justify-items: end;
  font-weight: 650;
}
.direction {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--on-cloth-muted);
}
.direction svg {
  width: 44px;
  color: var(--gold);
  transition: transform 0.5s;
}
.direction .reversed {
  transform: scaleX(-1);
}

@media (min-width: 761px) and (max-height: 760px) {
  .screen {
    --card-w: clamp(56px, 5.4vw, 74px);
  }
  .opponents {
    grid-template-columns: repeat(var(--n), minmax(0, 84px));
  }
  .table {
    padding-block: 8px;
  }
}
@media (max-width: 760px) {
  .wall {
    padding-inline: 14px;
  }
  .cat,
  .feed {
    display: none;
  }
  .opponents {
    grid-template-columns: repeat(var(--n), minmax(0, 84px));
    gap: 8px 14px;
  }
  /* À plus de quatre, deux rangées de cadres. */
  .many {
    grid-template-columns: repeat(var(--half), minmax(0, 66px));
    gap: 4px 22px;
  }
  .table {
    grid-template-columns: minmax(0, 1fr);
    align-content: center;
    gap: 6px;
    padding: 12px 16px;
  }
  .table {
    position: relative;
  }
  .round {
    position: absolute;
    inset: 10px 16px auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
@media (max-width: 1200px) {
  .cat {
    display: none;
  }
}
@media (max-width: 480px) {
  .direction span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}
@media (max-width: 760px) and (max-height: 720px) {
  .screen {
    --card-w: 54px;
  }
  .opponents {
    grid-template-columns: repeat(var(--n), minmax(0, 60px));
  }
  .many {
    grid-template-columns: repeat(var(--half), minmax(0, 46px));
    gap: 2px 32px;
  }
  .wall {
    padding-bottom: 6px;
  }
  .table {
    padding-block: 8px;
  }
}
/* Téléphone à l'horizontale : le mur à gauche, la table à droite. */
@media (min-width: 600px) and (max-height: 500px) {
  .screen {
    --card-w: 52px;
    flex-direction: row;
  }
  .wall {
    flex: 0 0 38%;
    padding: 6px 12px;
  }
  .opponents,
  .many {
    grid-template-columns: repeat(min(var(--n), 4), minmax(0, 52px));
    gap: 6px 20px;
  }
  .cloth {
    min-width: 0;
    border-top: 0;
    border-left: 10px solid var(--wood);
  }
  .feed {
    display: none;
  }
  .table {
    position: relative;
    grid-template-columns: minmax(0, 1fr);
    padding: 6px 16px;
  }
  .round {
    position: absolute;
    inset: 10px 16px auto;
    display: flex;
    justify-content: space-between;
  }
}
</style>
