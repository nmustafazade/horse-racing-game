<script setup>
import { Radio } from "@lucide/vue";
import { useRaceStore } from "../stores/raceStore";

const store = useRaceStore();
</script>

<template>
  <section class="panel commentary-panel">
    <div class="panel-heading inline">
      <Radio :size="18" />
      <div>
        <p class="eyebrow">Activity Stream</p>
        <h2>Race Log</h2>
      </div>
    </div>

    <ol v-if="store.commentary.length" class="commentary-list">
      <li v-for="item in store.commentary" :key="item">{{ item }}</li>
    </ol>
    <div v-else class="small-empty">No calls yet.</div>
  </section>
</template>
