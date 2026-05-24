<script setup>
defineProps({
  color: {
    type: String,
    required: true,
  },
});
</script>

<template>
  <svg class="horse-marker" viewBox="0 0 96 54" role="img" aria-label="horse">
    <ellipse class="horse-shadow" cx="49" cy="47" rx="39" ry="3" />
    <path class="horse-tail" :fill="color" d="M25 26c-8-5-14-3-18 2 7 0 10 3 14 7l8-3Z" />
    <path
      class="horse-body"
      :fill="color"
      d="M21 30c3-8 11-12 23-12 8 0 14 3 20 1l11-7c5-3 11-1 12 4l5 3-5 5-10-2-7 10-9 2 8 11h-6L51 34H38L29 45h-6l8-15Z"
    />
    <path class="saddle-cloth" d="M37 20h19l5 10H41Z" />
    <circle class="jockey-helmet" :fill="color" cx="47" cy="8" r="4.5" />
    <path class="jockey-body" :fill="color" d="M43 13c5-2 9 0 12 5l9 5-2 4-12-5-7 1-8 8-4-3 8-12Z" />
    <path
      class="horse-detail"
      d="M74 14c2-4 5-6 9-5M39 32 31 45M49 33 45 45M62 32 70 44M69 30 85 44"
    />
    <path class="jockey-detail" d="m45 13 7 8m-14-4 13 1 11 7" />
    <circle class="horse-eye" cx="81.5" cy="16.5" r="1.6" />
  </svg>
</template>
