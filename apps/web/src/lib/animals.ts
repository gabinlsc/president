/**
 * Les portraits officiels : dix animaux, dessinés dans une toile de 100 × 120, tête autour de (50, 50).
 * Le costume, l'écharpe et le bonnet sont ajoutés par `PortraitFrame.vue`.
 */
export interface Animal {
  readonly wall: string;
  readonly tie: string;
  readonly head: string;
}

const INK = '#16213f';
const eyes = (x: number, y: number, r = 3.4): string =>
  `<g fill="${INK}"><circle cx="${50 - x}" cy="${y}" r="${r}"/><circle cx="${50 + x}" cy="${y}" r="${r}"/></g>`;
/** Dessine un côté, puis son reflet. */
const twice = (shape: string): string =>
  `${shape}<g transform="translate(100 0) scale(-1 1)">${shape}</g>`;

export const FOX: Animal = {
  wall: '#2f5d5f',
  tie: '#f0b429',
  head:
    twice(
      `<path fill="#D9692F" d="M24 40L21 6L48 26Z"/><path fill="#5A2A1C" d="M28 30L26 15L39 25Z"/>`,
    ) +
    `<path fill="#D9692F" d="M50 84C30 78 20 56 23 36C32 22 68 22 77 36C80 56 70 78 50 84Z"/>
    <path fill="#FFF3E2" d="M50 84C34 78 24 62 22 48C34 47 43 56 50 70C57 56 66 47 78 48C76 62 66 78 50 84Z"/>
    <ellipse cx="50" cy="80" rx="5.5" ry="4.5" fill="${INK}"/>` +
    eyes(12, 47),
};
export const HEN: Animal = {
  wall: '#40507a',
  tie: '#b4452c',
  head: `<path fill="#D0392B" d="M35 30C29 14 42 9 44 18C44 5 57 5 57 18C60 9 72 14 65 30Z"/>
    <path fill="#FBF4E6" d="M50 20C70 20 76 40 74 60C73 74 78 86 82 94H18C22 86 27 74 26 60C24 40 30 20 50 20Z"/>
    <path fill="#D0392B" d="M43 66C38 80 47 85 50 77C53 85 62 80 57 66Z"/>
    <path fill="#F0B429" d="M39 54Q50 46 61 54L50 70Z"/>${eyes(12, 44)}`,
};
export const LION: Animal = {
  wall: '#4a5a42',
  tie: '#b4452c',
  head: `<path fill="#9A4A1C" d="M50 8L60 14L72 13L77 24L88 31L86 43L92 54L84 63L83 76L71 79L63 89L50 85L37 89L29 79L17 76L16 63L8 54L14 43L12 31L23 24L28 13L40 14Z"/>
    ${twice(`<circle cx="29" cy="29" r="8" fill="#E6A94E"/>`)}
    <ellipse cx="50" cy="52" rx="26" ry="27" fill="#E6A94E"/>
    <ellipse cx="50" cy="65" rx="14" ry="10" fill="#FBE6BE"/>
    <path fill="${INK}" d="M43 56H57L50 64Z"/>
    <path fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" d="M50 63V68M42 69Q46 73 50 68Q54 73 58 69"/>${eyes(11, 47)}`,
};
const BEAR: Animal = {
  wall: '#8a6b2f',
  tie: '#2f5d5f',
  head: `${twice(`<circle cx="27" cy="26" r="12" fill="#6B4229"/><circle cx="27" cy="26" r="6" fill="#B07A50"/>`)}
    <ellipse cx="50" cy="52" rx="32" ry="31" fill="#6B4229"/>
    <ellipse cx="50" cy="65" rx="16" ry="12" fill="#D9AE7E"/>
    <ellipse cx="50" cy="59" rx="6.5" ry="4.5" fill="${INK}"/>
    <path fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" d="M50 63V68M44 70Q50 74 56 70"/>${eyes(13, 45)}`,
};
const OWL: Animal = {
  wall: '#5c4668',
  tie: '#f0b429',
  head: `<path fill="#A06F42" d="M17 18L36 28H64L83 18C88 60 76 86 50 86S12 60 17 18Z"/>
    ${twice(`<circle cx="36" cy="48" r="15" fill="#F6E3BE"/><circle cx="37" cy="48" r="7" fill="${INK}"/><circle cx="39.5" cy="45.5" r="2.2" fill="#fff"/>`)}
    <path fill="#F0B429" d="M50 54L43 62L50 74L57 62Z"/>
    <circle cx="64" cy="48" r="16" fill="none" stroke="#F0B429" stroke-width="3"/>
    <path fill="none" stroke="#F0B429" stroke-width="2" d="M79 54Q86 74 78 96"/>`,
};
const FROG: Animal = {
  wall: '#7a5236',
  tie: '#2447d6',
  head: `${twice(`<circle cx="31" cy="30" r="14" fill="#5FA84E"/>`)}
    <ellipse cx="50" cy="57" rx="35" ry="28" fill="#5FA84E"/>
    <path fill="#CBE5B4" d="M22 66Q50 84 78 66Q70 85 50 85T22 66Z"/>
    ${twice(`<circle cx="31" cy="29" r="9" fill="#fff"/><circle cx="33" cy="30" r="4.6" fill="${INK}"/>`)}
    <path fill="none" stroke="#23471D" stroke-width="3" stroke-linecap="round" d="M22 61Q50 80 78 61"/>
    <path fill="#23471D" d="M45 52h2.6v2.6H45zM52.6 52h2.6v2.6h-2.6z"/>`,
};
const PIG: Animal = {
  wall: '#36576e',
  tie: '#7a2331',
  head: `${twice(`<path fill="#DE8279" d="M20 42L15 13L45 26Z"/>`)}
    <ellipse cx="50" cy="54" rx="32" ry="30" fill="#F2AAA0"/>
    <ellipse cx="50" cy="64" rx="15" ry="11" fill="#DE8279"/>
    <g fill="#7A2B2B"><ellipse cx="44.5" cy="64" rx="3" ry="4.4"/><ellipse cx="55.5" cy="64" rx="3" ry="4.4"/></g>${eyes(14, 46)}`,
};
const HARE: Animal = {
  wall: '#7b3f4b',
  tie: '#46a86b',
  head: `${twice(`<g transform="rotate(-8 38 24)"><ellipse cx="38" cy="24" rx="9" ry="23" fill="#BDB6AE"/><ellipse cx="38" cy="25" rx="4" ry="16" fill="#EBA9A2"/></g>`)}
    <ellipse cx="50" cy="60" rx="28" ry="26" fill="#BDB6AE"/>
    <path fill="#fff" d="M46 74h8v9h-8z"/>
    ${twice(`<ellipse cx="43" cy="69" rx="9" ry="7.5" fill="#F4EFE9"/>`)}
    <path fill="#D9736B" d="M45 60H55L50 66Z"/>${eyes(13, 53)}`,
};
const DUCK: Animal = {
  wall: '#93603f',
  tie: '#f0b429',
  head: `<path fill="#1F6B4A" d="M50 18C72 18 78 40 72 56C69 66 70 76 72 84H28C30 76 31 66 28 56C22 40 28 18 50 18Z"/>
    <path fill="#fff" d="M28 78Q50 88 72 78L74 88Q50 97 26 88Z"/>
    <path fill="#F0B429" d="M33 54Q50 42 67 54Q76 66 50 69Q24 66 33 54Z"/>
    <path fill="none" stroke="#A56A12" stroke-width="2.4" stroke-linecap="round" d="M32 60Q50 66 68 60"/>
    ${twice(`<circle cx="38" cy="40" r="6" fill="#fff"/><circle cx="39" cy="40" r="3.4" fill="${INK}"/>`)}`,
};
const DOG: Animal = {
  wall: '#3f6a55',
  tie: '#b4452c',
  head: `<path fill="#F0DFC2" d="M50 18C74 18 78 42 74 60C71 76 62 86 50 86S29 76 26 60C22 42 26 18 50 18Z"/>
    <path fill="#8A5531" d="M52 18C74 18 78 40 75 56C64 60 54 50 52 38Z"/>
    ${twice(`<path fill="#6B3F22" d="M34 20C14 20 8 44 13 72C24 76 31 62 30 46Z"/>`)}
    <ellipse cx="50" cy="63" rx="9" ry="6.5" fill="${INK}"/>
    <path fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" d="M50 69V74M40 74Q45 79 50 74Q55 79 60 74"/>${eyes(12, 46)}`,
};

const ANIMALS: readonly Animal[] = [FOX, OWL, BEAR, FROG, HEN, PIG, HARE, DUCK, DOG, LION];

function hash(text: string): number {
  let h = 7;
  for (const ch of text) h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  return h;
}

/** Un animal par nom, sans doublon autour d'une table : tout le monde voit les mêmes portraits. */
export function assignAnimals(names: readonly string[]): Animal[] {
  const taken = new Set<number>();
  return names.map((name) => {
    let i = hash(name.trim().toLowerCase()) % ANIMALS.length;
    while (taken.has(i) && taken.size < ANIMALS.length) i = (i + 1) % ANIMALS.length;
    taken.add(i);
    return ANIMALS[i]!;
  });
}
