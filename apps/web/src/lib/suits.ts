import type { Suit } from '@president/shared';

/** Enseignes dessinées dans un carré de 24 : le même tracé partout, quel que soit l'appareil. */
export const SUIT_PATHS: Readonly<Record<Suit, string>> = {
  hearts:
    'M12 21.500C5 16 1.500 12.500 1.500 8A5.500 5.500 0 0 1 12 5.500A5.500 5.500 0 0 1 22.500 8C22.500 12.500 19 16 12 21.500Z',
  diamonds: 'M12 1L20.500 12L12 23L3.500 12Z',
  spades:
    'M12 1.500C17 6.500 22 10 22 14.500A4.800 4.800 0 0 1 13.200 17.200C13.500 19.500 14.500 21.500 16 22.500H8C9.500 21.500 10.500 19.500 10.800 17.200A4.800 4.800 0 0 1 2 14.500C2 10 7 6.500 12 1.500Z',
  clubs:
    'M12 1.500A5 5 0 0 1 16.200 9.200A5 5 0 1 1 13.300 16.600C13.600 19.200 14.500 21.500 16 22.500H8C9.500 21.500 10.400 19.200 10.700 16.600A5 5 0 1 1 7.800 9.200A5 5 0 0 1 12 1.500Z',
};
