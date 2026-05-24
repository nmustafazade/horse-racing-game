<script setup>
import { useRaceStore } from '../stores/raceStore';

const store = useRaceStore();

function isCurrentRace(race) {
  return race.number === store.currentRaceIndex + 1;
}

function isFinishedRace(race) {
  return store.results.some((result) => result.id === race.id);
}
</script>

<template>
  <section class="panel program-panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Queue</p>
        <h2>Race Schedule</h2>
      </div>
      <span class="panel-count">{{ store.completedCount }}/{{ store.program.length }}</span>
    </div>

    <ol class="program-list">
      <li
        v-for="race in store.program"
        :key="race.id"
        :class="{ active: isCurrentRace(race), done: isFinishedRace(race) }"
      >
        <span>{{ race.number }}</span>
        <div>
          <strong>{{ race.distance }}m</strong>
          <small>{{ race.entrants.length }} entries</small>
        </div>
      </li>
    </ol>
  </section>
</template>
