<script setup>
import { computed } from "vue";
import { Pause, Play, RotateCcw, SkipForward, Wand2 } from "@lucide/vue";
import { useRaceStore } from "../stores/raceStore";

const store = useRaceStore();

const primaryLabel = computed(() => {
  if (store.status === "running") {
    return "Running";
  }

  if (store.status === "paused") {
    return "Resume";
  }

  if (store.status === "complete") {
    return "New card";
  }

  if (store.status === "idle") {
    return "Generate";
  }

  if (store.currentRace) {
    return "Next race";
  }

  return "Start race";
});

const currentRaceNumber = computed(() => {
  const nextRaceNumber = store.currentRaceIndex + 1;

  if (nextRaceNumber > store.distances.length) {
    return store.distances.length;
  }

  return nextRaceNumber;
});

const activeDistance = computed(() => {
  if (!store.activeProgramRace) {
    return "----";
  }

  return store.activeProgramRace.distance;
});

const favoriteName = computed(() => {
  if (!store.favoriteHorse) {
    return "No runner selected";
  }

  return store.favoriteHorse.name;
});

const completedPercent = computed(() => {
  if (store.distances.length === 0) {
    return 0;
  }

  return (store.completedCount / store.distances.length) * 100;
});

function shouldShowWandIcon() {
  return store.status === "complete" || store.status === "idle";
}

function handlePrimary() {
  if (store.status === "paused") {
    store.resumeRace();
    return;
  }

  if (store.status === "complete" || store.status === "idle") {
    store.generateTournament();
    return;
  }

  store.startNextRace();
}
</script>

<template>
  <section class="panel control-bar" aria-label="Race controls">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Command Center</p>
        <h2>Race Control</h2>
      </div>
      <span class="status-pill" :class="store.status">{{ store.status }}</span>
    </div>

    <div class="race-brief" aria-live="polite">
      <div class="heat-display">
        <span>Next Race</span>
        <strong>{{ currentRaceNumber }}</strong>
        <small>of {{ store.distances.length }}</small>
      </div>
      <div class="brief-details">
        <div>
          <span>Distance</span>
          <strong>{{ activeDistance }}<small>m</small></strong>
        </div>
        <div class="brief-progress">
          <span>Progress</span>
          <strong
            >{{ store.completedCount }}/{{ store.distances.length }}</strong
          >
          <i><b :style="{ width: `${completedPercent}%` }"></b></i>
        </div>
      </div>
    </div>

    <div class="selection-card">
      <span>Watching</span>
      <strong>{{ favoriteName }}</strong>
      <small>Favorite runner</small>
    </div>

    <div class="control-dock">
      <button
        type="button"
        class="icon-button primary"
        :disabled="store.status === 'running'"
        @click="handlePrimary"
      >
        <Wand2 v-if="shouldShowWandIcon()" :size="18" />
        <Play v-else :size="18" />
        <span>{{ primaryLabel }}</span>
      </button>

      <div class="utility-buttons">
        <button
          type="button"
          class="square-button"
          title="Pause race"
          :disabled="store.status !== 'running'"
          @click="store.pauseRace()"
        >
          <Pause :size="17" />
          <span>Pause</span>
        </button>

        <button
          type="button"
          class="square-button"
          title="Skip race"
          :disabled="store.status !== 'running' && store.status !== 'paused'"
          @click="store.skipRace()"
        >
          <SkipForward :size="17" />
          <span>Skip</span>
        </button>

        <button
          type="button"
          class="square-button"
          title="Reset tournament"
          @click="store.resetTournament()"
        >
          <RotateCcw :size="17" />
          <span>Reset</span>
        </button>
      </div>
    </div>

    <button
      type="button"
      class="icon-button secondary card-action"
      title="Generate tournament"
      @click="store.generateTournament()"
    >
      <Wand2 :size="16" />
      <span>Generate New Card</span>
    </button>
  </section>
</template>
