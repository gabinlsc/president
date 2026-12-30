<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { MAX_PLAYERS, MAX_SOLO_BOTS, MIN_SOLO_BOTS, NAME_MAX_LENGTH } from '@president/shared';
import { useGameStore } from '../stores/game';
import { assignAnimals } from '../lib/animals';
import { storage } from '../lib/storage';
import { installState, onInstallChange, promptInstall } from '../lib/pwa';
import { fetchProfile, PROFILE_PAGE, type Profile } from '../lib/profile';
import PortraitFrame from './PortraitFrame.vue';
import ReportButton from './ReportButton.vue';
import SalonCat from './SalonCat.vue';
import TopBar from './TopBar.vue';

/** Les noms que le serveur donne aux bots, dans l'ordre : on accroche déjà leurs portraits. */
const BOTS = ['Camille', 'Sacha', 'Lou', 'Noa', 'Charlie', 'Alex', 'Robin'];
const CODE = /^[0-9A-F]{4}$/;

const store = useGameStore();
const invitedTo = (new URLSearchParams(window.location.search).get('table') ?? '').toUpperCase();
const invited = CODE.test(invitedTo);

const mode = ref<'solo' | 'friends'>(invited ? 'friends' : 'solo');
const bots = ref(MIN_SOLO_BOTS);
const code = ref(invited ? invitedTo : '');
const name = ref(storage.name());
const missing = ref<'name' | 'code' | null>(null);
const nameInput = ref<HTMLInputElement | null>(null);
const codeInput = ref<HTMLInputElement | null>(null);

const profile = ref<Profile | null>(null);
onMounted(async () => {
  const found = await fetchProfile();
  if (!found) return;
  profile.value = found;
  name.value = found.name;
});

const install = ref(installState());
const iosHint = ref(false);
const stopInstall = onInstallChange(() => (install.value = installState()));
onBeforeUnmount(stopInstall);
function installApp() {
  if (install.value.canPrompt) void promptInstall();
  else iosHint.value = !iosHint.value;
}

const animals = computed(() => assignAnimals([name.value || 'vous', ...BOTS]));
const disabled = computed(() => !store.connected || store.pending);

function ready(): boolean {
  if (name.value.trim()) return true;
  missing.value = 'name';
  nameInput.value?.focus();
  return false;
}
function solo(): void {
  if (ready()) void store.create({ mode: 'solo', name: name.value, bots: bots.value });
}
function create(): void {
  if (ready()) void store.create({ mode: 'online', name: name.value });
}
function join(): void {
  if (!ready()) return;
  const wanted = code.value.trim().toUpperCase();
  if (!CODE.test(wanted)) {
    missing.value = 'code';
    codeInput.value?.focus();
    return;
  }
  void store.join({ code: wanted, name: name.value });
}
</script>

<template>
  <header class="wall on-wall">
    <div class="inner top">
      <TopBar />
      <div class="scene">
        <div class="hero">
          <h1>Le Président</h1>
          <p>Premier sorti, président.<br />Dernier sorti, trou du cul.</p>
          <div class="tabs" role="tablist" aria-label="Mode de jeu">
            <button
              v-for="[key, label] in [
                ['solo', 'Solo'],
                ['friends', 'Entre amis'],
              ] as const"
              :key="key"
              type="button"
              role="tab"
              :aria-selected="mode === key"
              @click="mode = key"
            >
              {{ label }}
            </button>
          </div>
        </div>
        <div class="gallery">
          <div class="you">
            <PortraitFrame :animal="animals[0]!" role="president" lit />
            <strong>{{ name.trim() || 'Vous' }}</strong>
          </div>
          <TransitionGroup name="hang" tag="div" class="others" aria-hidden="true">
            <template v-if="mode === 'solo'">
              <div v-for="i in bots" :key="i">
                <PortraitFrame :animal="animals[i]!" />
                <span>{{ BOTS[i - 1] }}</span>
              </div>
            </template>
            <template v-else>
              <div v-for="i in MAX_PLAYERS - 1" :key="`free-${i}`"><PortraitFrame /></div>
            </template>
          </TransitionGroup>
        </div>
      </div>
    </div>
  </header>

  <main class="cloth">
    <div class="inner setting">
      <SalonCat class="cat" />
      <label class="pseudo">
        <span class="label">Votre pseudo</span>
        <input
          ref="nameInput"
          v-model="name"
          class="input"
          :maxlength="NAME_MAX_LENGTH"
          autocomplete="nickname"
          :readonly="profile !== null"
          :aria-invalid="missing === 'name'"
          @input="missing = null"
          @keydown.enter="mode === 'solo' ? solo() : invited ? join() : create()"
        />
        <strong v-if="missing === 'name'" class="help bad" role="alert"
          >Il faut un nom à graver sous votre portrait.</strong
        >
        <span v-else-if="profile" class="help"
          >Vous jouez avec votre profil. <a :href="PROFILE_PAGE">Mon profil</a></span
        >
        <span v-else class="help"
          >N’importe lequel. <a :href="PROFILE_PAGE">Réserver le mien</a></span
        >
      </label>

      <p v-if="store.error" class="error" role="alert">{{ store.error }}</p>

      <div v-if="mode === 'solo'" class="solo">
        <div class="stepper">
          <button
            type="button"
            class="btn"
            aria-label="Un bot de moins"
            :disabled="bots <= MIN_SOLO_BOTS"
            @click="bots--"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path stroke="currentColor" stroke-width="3" d="M4 12h16" />
            </svg>
          </button>
          <output aria-live="polite">{{ bots }} adversaires</output>
          <button
            type="button"
            class="btn"
            aria-label="Un bot de plus"
            :disabled="bots >= MAX_SOLO_BOTS"
            @click="bots++"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path stroke="currentColor" stroke-width="3" d="M4 12h16M12 4v16" />
            </svg>
          </button>
        </div>
        <button type="button" class="btn btn-main go" :disabled="disabled" @click="solo">
          Jouer en solo
        </button>
      </div>

      <div v-else class="friends" :class="{ invited }">
        <section>
          <h2>Ouvrir une table</h2>
          <p>De 2 à {{ MAX_PLAYERS }} joueurs. Vous envoyez le lien à vos amis.</p>
          <button
            type="button"
            class="btn"
            :class="{ 'btn-main': !invited }"
            :disabled="disabled"
            @click="create"
          >
            Créer une table
          </button>
        </section>
        <form @submit.prevent="join">
          <h2>Rejoindre des amis</h2>
          <label>
            <span class="label">Code de la table</span>
            <input
              ref="codeInput"
              v-model="code"
              class="input code"
              maxlength="4"
              placeholder="A1B2"
              autocomplete="off"
              autocapitalize="characters"
              spellcheck="false"
              :aria-invalid="missing === 'code'"
              @input="missing = null"
            />
            <strong v-if="missing === 'code'" class="help bad" role="alert"
              >Le code fait quatre caractères, comme A1B2.</strong
            >
          </label>
          <button type="submit" class="btn" :class="{ 'btn-main': invited }" :disabled="disabled">
            Rejoindre
          </button>
        </form>
      </div>
    </div>

    <footer>
      <span v-if="install.canPrompt || install.ios">
        <button type="button" class="btn" @click="installApp">Installer l’appli</button>
        <span v-if="iosHint && install.ios" role="status" class="ios"
          >Touchez « Partager » puis « Sur l’écran d’accueil ».</span
        >
      </span>
      <ReportButton game="president" phase="home" />
    </footer>
  </main>
</template>

<style scoped>
.top {
  padding-top: max(16px, env(safe-area-inset-top));
}
.scene {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
  gap: 40px;
  align-items: center;
  min-height: 430px;
  padding: 14px 0 44px;
}
.hero {
  display: grid;
  gap: 18px;
  justify-items: start;
}
h1 {
  color: var(--light);
  font-size: clamp(3.4rem, 7.6vw, 6rem);
  letter-spacing: -0.05em;
  line-height: 0.9;
}
.hero p {
  font-size: 1.25rem;
}
.tabs {
  display: flex;
  gap: 4px;
}
.tabs button {
  min-height: 46px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--radius);
  background: var(--wall-soft);
  font-weight: 650;
}
.tabs button:hover {
  background: var(--wall-hover);
}
.tabs [aria-selected='true'] {
  background: var(--light);
  color: var(--ink);
}

.gallery {
  display: grid;
  grid-template-columns: minmax(0, 0.62fr) minmax(0, 1.38fr);
  gap: 28px;
  align-items: center;
}
.you,
.others > div {
  display: grid;
  justify-items: center;
  gap: 2px;
  min-width: 0;
}
.you strong {
  max-width: 100%;
  overflow: hidden;
  font-size: 1.15rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.others {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px 14px;
}
.others > div {
  color: var(--on-wall-muted);
  font-size: 0.95rem;
}
.hang-enter-active {
  transition:
    translate 0.35s cubic-bezier(0.3, 1.6, 0.5, 1),
    opacity 0.2s;
}
.hang-enter-from {
  translate: 0 -30px;
  opacity: 0;
}
.hang-leave-active {
  display: none;
}

.setting {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px 48px;
  align-items: start;
  padding-block: 44px 28px;
}
.cat {
  position: absolute;
  right: 20px;
  bottom: calc(100% + 18px);
  width: 78px;
}
.help {
  display: block;
  min-height: 1.5em;
  margin-top: 6px;
  color: var(--on-cloth-muted);
  line-height: 1.5;
}
.bad {
  color: #ffc9bc;
}
.error {
  grid-column: 1 / -1;
  order: -1;
  padding: 12px 16px;
  border-radius: var(--radius);
  background: var(--bad);
  color: #fff;
  font-weight: 600;
}
.solo {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: center;
  margin-top: 30px;
}
.stepper {
  display: flex;
  align-items: center;
  gap: 10px;
}
.stepper .btn {
  width: 48px;
  padding: 0;
}
.stepper output {
  min-width: 118px;
  font-weight: 650;
  text-align: center;
}
.go {
  flex: 1 1 200px;
  font-size: 1.1rem;
}
.friends {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 32px 48px;
}
.friends section,
.friends form {
  display: grid;
  gap: 14px;
  align-content: start;
}
.friends h2 {
  font-size: 1.5rem;
}
.invited form {
  order: -1;
}
.code {
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 8px 24px;
  margin-top: auto;
  padding: 0 16px max(12px, env(safe-area-inset-bottom));
}
.ios {
  margin-left: 12px;
}

@media (max-width: 900px) {
  .scene {
    grid-template-columns: minmax(0, 1fr);
    gap: 26px;
    min-height: 0;
    padding: 24px 0 30px;
  }
  .gallery {
    max-width: 560px;
  }
}
@media (max-width: 700px) {
  .gallery {
    gap: 16px;
  }
  .others {
    gap: 8px 10px;
  }
  .others span {
    font-size: 0.875rem;
  }
  .setting,
  .friends {
    grid-template-columns: minmax(0, 1fr);
  }
  .setting {
    padding-top: 26px;
  }
  .solo {
    margin-top: 0;
  }
  .stepper {
    flex: 1 1 100%;
    justify-content: space-between;
  }
  .cat {
    display: none;
  }
}
</style>
