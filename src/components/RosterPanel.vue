<script setup>
import { Star } from '@lucide/vue';
import { useRaceStore } from '../stores/raceStore';

const store = useRaceStore();

function isFavoriteHorse(horse) {
  return store.favoriteHorseId === horse.id;
}

function favoriteButtonTitle(horse) {
  if (isFavoriteHorse(horse)) {
    return 'Clear favorite';
  }

  return 'Pick favorite';
}
</script>

<template>
  <section class="panel roster-panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Runner Database</p>
        <h2>Field Directory</h2>
        <p class="panel-note">Mark one runner to track it across the card.</p>
      </div>
      <span class="panel-count">{{ store.horses.length }}</span>
    </div>

    <div class="horse-list" role="list">
      <article
        v-for="horse in store.horses"
        :key="horse.id"
        class="horse-row"
        :class="{ favorite: isFavoriteHorse(horse) }"
        role="listitem"
      >
        <span class="swatch" :style="{ background: horse.color }"></span>
        <div>
          <strong>{{ horse.name }}</strong>
          <div class="condition-bar" aria-label="condition">
            <span :style="{ width: `${horse.condition}%`, background: horse.color }"></span>
          </div>
        </div>
        <b>{{ horse.condition }}</b>
        <button
          type="button"
          class="favorite-button"
          :title="favoriteButtonTitle(horse)"
          :aria-pressed="isFavoriteHorse(horse)"
          @click="store.setFavoriteHorse(horse.id)"
        >
          <Star :size="15" />
        </button>
      </article>
    </div>
  </section>
</template>
