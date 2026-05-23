export const RACE_DISTANCES = [1200, 1400, 1600, 1800, 2000, 2200];

const BASE_METERS_PER_SECOND = 15.2;

// Returns a decimal within the supplied range for small performance variations.
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

// Shuffles a copy of the pool and selects the requested number of race entrants.
export function shufflePick(items, count) {
  const pool = [...items];

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const currentItem = pool[index];
    pool[index] = pool[swapIndex];
    pool[swapIndex] = currentItem;
  }

  return pool.slice(0, count);
}

// Calculates how long a horse takes to finish a race
export function calculateRaceTime(horse, distance) {
  // Convert condition from 0-100 scale to 0-1
  const conditionScore = horse.condition / 100;

  // Better condition increases horse speed
  const conditionBoost = 0.82 + conditionScore * 0.36;

  // Only distances above 1200m create extra fatigue
  const extraDistance = distance - 1200;

  // Horses with worse condition get tired more easily
  const tiredness = (extraDistance / 1000) * (1 - conditionScore) * 0.18;

  // Converts tiredness into a slowdown multiplier
  const staminaPenalty = 1 + tiredness;

  // Random factor for how well the horse starts
  const startLuck = randomBetween(0.97, 1.05);

  // Random factor for stride/running rhythm
  const strideLuck = randomBetween(0.9, 1.14);

  // Small chance for an unexpected good/bad performance
  let upsetLuck = 1;

  if (Math.random() < 0.09) {
    upsetLuck = randomBetween(0.92, 1.14);
  }

  // Speed before stamina effects are applied
  const speedBeforeTiredness =
    BASE_METERS_PER_SECOND *
    conditionBoost *
    startLuck *
    strideLuck *
    upsetLuck;

  // Final speed after fatigue penalty
  const finalSpeed = speedBeforeTiredness / staminaPenalty;

  // Time = distance / speed
  const raceTime = distance / finalSpeed;

  // Return race time rounded to 2 decimals
  return Number(raceTime.toFixed(2));
}

// Calculates every entrant's time, then assigns positions from fastest to slowest.
export function simulateRace(entrants, distance) {
  const results = entrants.map((horse) => {
    return {
      horseId: horse.id,
      name: horse.name,
      color: horse.color,
      condition: horse.condition,
      distance,
      time: calculateRaceTime(horse, distance),
    };
  });

  results.sort((leftHorse, rightHorse) => {
    return leftHorse.time - rightHorse.time;
  });

  results.forEach((result, index) => {
    result.position = index + 1;
  });

  return results;
}

// Maps simulated times to short UI animation durations while preserving finish order.
export function attachVisualTimings(results) {
  let fastest = 0;
  let slowest = 0;

  if (results.length > 0) {
    fastest = results[0].time;
    slowest = results[results.length - 1].time;
  }

  const spread = Math.max(1, slowest - fastest);

  return results.map((result) => {
    const delayRatio = (result.time - fastest) / spread;
    const finishMs = 7600 + delayRatio * 3300;

    return {
      ...result,
      progress: 0,
      finished: false,
      finishMs,
    };
  });
}
