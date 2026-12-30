import {
  ROLE_LABELS,
  rankLabel,
  type GameEvent,
  type PlayerId,
  type Rank,
  type Role,
  type TrickFormat,
} from '@president/shared';

export const FORMAT_LABELS: Readonly<Record<TrickFormat, string>> = {
  1: 'en simple',
  2: 'en paire',
  3: 'en triple',
};

const FIGURES: Readonly<Partial<Record<Rank, string>>> = {
  11: 'Valet',
  12: 'Dame',
  13: 'Roi',
  14: 'As',
};
/** « un 7 », « une Dame », « 2 Rois », « 3 As ». */
export function cardName(rank: Rank, count = 1): string {
  const word = FIGURES[rank] ?? rankLabel(rank);
  if (count === 1) return `${rank === 12 ? 'une' : 'un'} ${word}`;
  if (FIGURES[rank]) return `${count} ${word}${rank === 14 ? '' : 's'}`;
  return `${count} fois ${word}`;
}
/** « du 7 », « de la Dame », « de l’As ». */
export function ofCard(rank: Rank): string {
  if (rank === 12) return 'de la Dame';
  if (rank === 14) return 'de l’As';
  return `du ${FIGURES[rank] ?? rankLabel(rank)}`;
}

export const roleLabel = (role: Role): string => ROLE_LABELS[role];

export const placeLabel = (place: number): string => `${place}${place === 1 ? 'er' : 'e'}`;

/** Human-readable line for the activity feed, or null for silent events. */
export function describeEvent(event: GameEvent, name: (id: PlayerId) => string): string | null {
  switch (event.type) {
    case 'dealt':
      return `Distribution de la manche ${event.round}.`;
    case 'exchanged':
      return 'Les échanges sont faits.';
    case 'played': {
      const [first] = event.cards;
      if (!first) return null;
      const what = cardName(first.rank, event.cards.length);
      return event.outOfTurn
        ? `${name(event.playerId)} coupe avec ${what} !`
        : `${name(event.playerId)} pose ${what}.`;
    }
    case 'passed':
      return `${name(event.playerId)} passe.`;
    case 'reversed':
      return 'Dame de pique : le sens s’inverse.';
    case 'trickCleared':
      switch (event.reason) {
        case 'two':
          return 'Le 2 remporte le pli.';
        case 'square':
          return 'Carré ! La table est nettoyée.';
        case 'presidentOut':
          return 'Premier sorti : le pli s’arrête.';
        case 'allPassed':
          return event.leaderId
            ? `Tout le monde passe : ${name(event.leaderId)} reprend la main.`
            : null;
      }
      return null;
    case 'playerFinished':
      return event.penalized
        ? `${name(event.playerId)} finit sur un 2 : Trou du cul d’office !`
        : `${name(event.playerId)} a posé sa dernière carte.`;
    case 'roundOver':
      return 'Manche terminée.';
  }
}
