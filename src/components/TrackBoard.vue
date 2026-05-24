<script setup>
import { computed, onBeforeUnmount, watch } from 'vue';
import { useRaceStore } from '../stores/raceStore';
import HorseMarker from './HorseMarker.vue';

const store = useRaceStore();
let frameId = 0;

const lanes = computed(() => {
  if (store.currentRace) {
    return buildCurrentRaceLanes();
  }

  return buildUpcomingRaceLanes();
});

const trackTitle = computed(() => {
  if (store.currentRace) {
    return `Heat ${store.currentRace.number}`;
  }

  return 'Awaiting Launch';
});

const displayedDistance = computed(() => {
  const race = store.currentRace || store.activeProgramRace;

  if (!race) {
    return '----';
  }

  return race.distance;
});

function buildCurrentRaceLanes() {
  const runners = store.currentRace.runners.map((runner) => {
    return {
      ...runner,
      entrantOrder: runner.lane,
    };
  });

  runners.sort((leftRunner, rightRunner) => {
    return leftRunner.entrantOrder - rightRunner.entrantOrder;
  });

  return runners;
}

function buildUpcomingRaceLanes() {
  if (!store.activeProgramRace) {
    return [];
  }

  return store.activeProgramRace.entrants.map((horse, index) => {
    const laneNumber = index + 1;

    return {
      ...horse,
      horseId: horse.id,
      progress: 0,
      lane: laneNumber,
      entrantOrder: laneNumber,
    };
  });
}

function isFavoriteHorse(horseId) {
  return store.favoriteHorseId === horseId;
}

function loop() {
  store.tick();
  frameId = requestAnimationFrame(loop);
}

function stopLoop() {
  if (frameId) {
    cancelAnimationFrame(frameId);
    frameId = 0;
  }
}

watch(
  () => store.status,
  (status) => {
    if (status === 'running' && !frameId) {
      frameId = requestAnimationFrame(loop);
    }

    if (status !== 'running') {
      stopLoop();
    }
  },
  { immediate: true },
);

onBeforeUnmount(stopLoop);
</script>

<template>
  <section class="track-board" aria-label="Race track">
    <div class="track-header">
      <div>
        <p class="eyebrow">Performance Monitor</p>
        <h2>{{ trackTitle }}</h2>
      </div>
      <div class="track-details">
        <div class="track-stat">
          <span>Length</span>
          <strong>{{ displayedDistance }}<small>m</small></strong>
        </div>
        <div class="track-stat">
          <span>Runners</span>
          <strong>{{ lanes.length }}</strong>
        </div>
      </div>
    </div>

    <div class="track" :class="{ empty: lanes.length === 0 }">
      <div v-if="lanes.length === 0" class="empty-state">Generate a tournament card.</div>

      <div v-if="lanes.length" class="track-axis" aria-hidden="true">
        <span>Gate</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span>Finish</span>
      </div>

      <div
        v-for="runner in lanes"
        :key="runner.horseId"
        class="lane"
        :class="{ favorite: isFavoriteHorse(runner.horseId) }"
      >
        <div class="lane-meta">
          <span>{{ runner.lane }}</span>
          <strong>{{ runner.name }}</strong>
          <em v-if="isFavoriteHorse(runner.horseId)">Watch</em>
          <small>{{ runner.condition }}</small>
        </div>
        <div class="lane-road">
          <div class="distance-marks" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div
            class="runner"
            :class="{ finished: runner.finished }"
            :style="{ '--runner-progress': runner.progress, '--runner-color': runner.color }"
          >
            <HorseMarker :color="runner.color" />
          </div>
        </div>
      </div>

      <div v-if="lanes.length" class="finish-line" aria-hidden="true">
      </div>
    </div>
  </section>
</template>
