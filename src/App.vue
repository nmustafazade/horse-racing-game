<script setup>
import { onMounted, ref } from "vue";
import { Moon, Sun } from "@lucide/vue";
import { useRaceStore } from "./stores/raceStore";
import CommentaryPanel from "./components/CommentaryPanel.vue";
import ControlBar from "./components/ControlBar.vue";
import ProgramPanel from "./components/ProgramPanel.vue";
import ResultsPanel from "./components/ResultsPanel.vue";
import RosterPanel from "./components/RosterPanel.vue";
import TrackBoard from "./components/TrackBoard.vue";

const store = useRaceStore();
const THEME_KEY = "derby-control-theme";
const theme = ref("dark");

onMounted(() => {
  const savedTheme = window.localStorage.getItem(THEME_KEY);
  const systemTheme = window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";

  theme.value =
    savedTheme === "light" || savedTheme === "dark" ? savedTheme : systemTheme;
  document.documentElement.dataset.theme = theme.value;
  store.generateTournament();
});

function toggleTheme() {
  theme.value = theme.value === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme.value;
  window.localStorage.setItem(THEME_KEY, theme.value);
}
</script>

<template>
  <main class="app-shell">
    <header class="system-header">
      <div class="product-lockup">
        <span class="product-mark" aria-hidden="true">TF</span>
        <div>
          <p class="eyebrow">Insider One Racing Club</p>
          <h1>Tournament Simulation</h1>
        </div>
      </div>

      <div class="system-summary" aria-label="Tournament summary">
        <div>
          <span>Rounds</span>
          <strong
            >{{ store.completedCount }}/{{ store.distances.length }}</strong
          >
        </div>
        <div>
          <span>Session</span>
          <strong class="session-state" :class="store.status">{{
            store.status
          }}</strong>
        </div>
      </div>

      <div class="system-tools">
        <button
          type="button"
          class="theme-switch"
          :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`"
          @click="toggleTheme"
        >
          <Sun v-if="theme === 'dark'" :size="17" />
          <Moon v-else :size="17" />
          <span>{{ theme === "dark" ? "Light" : "Dark" }}</span>
        </button>
      </div>
    </header>

    <div class="console-layout">
      <section class="visual-column" aria-label="Live race workspace">
        <TrackBoard />
        <RosterPanel />
      </section>

      <aside class="operations-column" aria-label="Race operations">
        <ControlBar />
        <ResultsPanel />
        <ProgramPanel />
        <CommentaryPanel />
      </aside>
    </div>
  </main>
</template>
