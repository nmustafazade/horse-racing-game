<script setup>
import { computed, ref, watch } from 'vue';
import { useRaceStore } from '../stores/raceStore';

const store = useRaceStore();
const selectedRaceId = ref(null);

const selectedResult = computed(() => {
  if (store.results.length === 0) {
    return null;
  }

  const selectedRace = store.results.find((result) => result.id === selectedRaceId.value);

  if (selectedRace) {
    return selectedRace;
  }

  return getLastResult();
});

function getLastResult() {
  const lastIndex = store.results.length - 1;
  const lastResult = store.results[lastIndex];

  if (!lastResult) {
    return null;
  }

  return lastResult;
}

watch(
  () => store.results.length,
  () => {
    const lastResult = getLastResult();

    if (lastResult) {
      selectedRaceId.value = lastResult.id;
    } else {
      selectedRaceId.value = null;
    }
  },
);

function isSelectedResult(result) {
  if (!selectedResult.value) {
    return false;
  }

  return selectedResult.value.id === result.id;
}
</script>

<template>
  <section class="panel results-panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Standings</p>
        <h2>Latest Results</h2>
      </div>
      <span class="panel-count">{{ store.results.length }}</span>
    </div>

    <div v-if="store.results.length" class="result-tabs" role="tablist" aria-label="Completed races">
      <button
        v-for="result in store.results"
        :key="result.id"
        type="button"
        :class="{ active: isSelectedResult(result) }"
        @click="selectedRaceId = result.id"
      >
        {{ result.distance }}m
      </button>
    </div>

    <ol v-if="selectedResult" class="finish-list">
      <li v-for="runner in selectedResult.finishOrder" :key="runner.horseId">
        <span>{{ runner.position }}</span>
        <i :style="{ background: runner.color }"></i>
        <strong>{{ runner.name }}</strong>
        <small>{{ runner.time }}s</small>
      </li>
    </ol>

    <div v-else class="small-empty">No completed races yet.</div>
  </section>
</template>
