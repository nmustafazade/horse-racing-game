import { defineStore } from 'pinia';
import { createHorsePool } from '../data/horses';
import {
  RACE_DISTANCES,
  attachVisualTimings,
  shufflePick,
  simulateRace,
} from '../utils/raceMechanics';

const MAX_LOG_ITEMS = 8;

function getNow() {
  if (typeof performance === 'undefined') {
    return Date.now();
  }

  return performance.now();
}

function easeOutCubic(value) {
  const distanceFromEnd = 1 - value;
  return 1 - distanceFromEnd ** 3;
}

export const useRaceStore = defineStore('race', {
  state: () => ({
    horses: [],
    program: [],
    results: [],
    commentary: [],
    distances: RACE_DISTANCES,
    currentRaceIndex: 0,
    currentRace: null,
    favoriteHorseId: null,
    status: 'idle',
    generatedAt: null,
  }),

  getters: {
    activeProgramRace(state) {
      const race = state.program[state.currentRaceIndex];

      if (!race) {
        return null;
      }

      return race;
    },

    favoriteHorse(state) {
      const horse = state.horses.find((item) => item.id === state.favoriteHorseId);

      if (!horse) {
        return null;
      }

      return horse;
    },

    completedCount(state) {
      return state.results.length;
    },

    isTournamentComplete(state) {
      return state.status === 'complete';
    },

    canStart(state) {
      return state.status === 'ready' || state.status === 'finished';
    },
  },

  actions: {
    generateTournament() {
      this.horses = createHorsePool();

      this.program = this.distances.map((distance, index) => {
        const raceNumber = index + 1;

        return {
          id: `race-${raceNumber}`,
          number: raceNumber,
          distance,
          entrants: shufflePick(this.horses, 10),
        };
      });

      this.results = [];
      this.currentRaceIndex = 0;
      this.currentRace = null;
      this.favoriteHorseId = null;
      this.generatedAt = new Date().toISOString();
      this.status = 'ready';
      this.commentary = ['Tournament card generated.'];
    },

    startNextRace(now = getNow()) {
      if (this.status === 'idle' || this.status === 'complete') {
        this.generateTournament();
      }

      const race = this.activeProgramRace;

      if (!race) {
        return;
      }

      if (this.status === 'running') {
        return;
      }

      const finishOrder = simulateRace(race.entrants, race.distance);
      const runnersWithTiming = attachVisualTimings(finishOrder);

      const runners = runnersWithTiming.map((runner) => {
        const laneIndex = race.entrants.findIndex((horse) => horse.id === runner.horseId);

        return {
          ...runner,
          lane: laneIndex + 1,
        };
      });

      this.currentRace = {
        id: race.id,
        number: race.number,
        distance: race.distance,
        runners,
        startedAt: now,
        pausedAt: null,
        pausedMs: 0,
      };
      this.status = 'running';
      this.addCommentary(`Race ${race.number} is underway at ${race.distance}m.`);
    },

    tick(now = getNow()) {
      if (this.status !== 'running') {
        return;
      }

      if (!this.currentRace) {
        return;
      }

      const elapsed = now - this.currentRace.startedAt - this.currentRace.pausedMs;
      let finishedCount = 0;

      this.currentRace.runners = this.currentRace.runners.map((runner) => {
        const rawProgress = Math.min(1, Math.max(0, elapsed / runner.finishMs));
        let progress = Math.min(0.985, easeOutCubic(rawProgress) * 0.995);

        if (rawProgress >= 1) {
          progress = 1;
        }

        const finished = progress >= 1;

        if (finished) {
          finishedCount += 1;
        }

        return { ...runner, progress, finished };
      });

      if (finishedCount === this.currentRace.runners.length) {
        this.finishCurrentRace();
      }
    },

    pauseRace(now = getNow()) {
      if (this.status !== 'running') {
        return;
      }

      if (!this.currentRace) {
        return;
      }

      this.currentRace.pausedAt = now;
      this.status = 'paused';
      this.addCommentary('Race paused.');
    },

    resumeRace(now = getNow()) {
      if (this.status !== 'paused') {
        return;
      }

      if (!this.currentRace) {
        return;
      }

      this.currentRace.pausedMs += now - this.currentRace.pausedAt;
      this.currentRace.pausedAt = null;
      this.status = 'running';
      this.addCommentary('Race resumed.');
    },

    skipRace() {
      const canSkip = this.status === 'running' || this.status === 'paused';

      if (!this.currentRace) {
        return;
      }

      if (!canSkip) {
        return;
      }

      this.currentRace.runners = this.currentRace.runners.map((runner) => {
        return {
          ...runner,
          progress: 1,
          finished: true,
        };
      });

      this.finishCurrentRace();
    },

    finishCurrentRace() {
      if (!this.currentRace) {
        return;
      }

      const finishOrder = this.currentRace.runners.map((runner) => {
        return {
          horseId: runner.horseId,
          name: runner.name,
          color: runner.color,
          condition: runner.condition,
          distance: runner.distance,
          time: runner.time,
          position: runner.position,
        };
      });

      finishOrder.sort((leftHorse, rightHorse) => {
        return leftHorse.position - rightHorse.position;
      });

      const raceResult = {
        id: this.currentRace.id,
        number: this.currentRace.number,
        distance: this.currentRace.distance,
        finishOrder,
      };

      const alreadyStored = this.results.some((result) => result.id === raceResult.id);

      if (!alreadyStored) {
        this.results.push(raceResult);
      }

      const winner = raceResult.finishOrder[0];
      this.addCommentary(`Race ${raceResult.number}: ${winner.name} wins in ${winner.time}s.`);

      const favoriteResult = raceResult.finishOrder.find((runner) => runner.horseId === this.favoriteHorseId);
      if (favoriteResult) {
        this.addCommentary(`Your pick ${favoriteResult.name} finished ${favoriteResult.position}.`);
      }

      if (this.currentRaceIndex >= this.program.length - 1) {
        this.status = 'complete';
      } else {
        this.currentRaceIndex += 1;
        this.status = 'finished';
      }
    },

    resetTournament() {
      this.horses = [];
      this.program = [];
      this.results = [];
      this.commentary = [];
      this.currentRaceIndex = 0;
      this.currentRace = null;
      this.favoriteHorseId = null;
      this.status = 'idle';
    },

    setFavoriteHorse(horseId) {
      if (this.favoriteHorseId === horseId) {
        this.favoriteHorseId = null;
      } else {
        this.favoriteHorseId = horseId;
      }

      const favorite = this.horses.find((horse) => horse.id === this.favoriteHorseId);

      if (favorite) {
        this.addCommentary(`${favorite.name} is your pick.`);
      } else {
        this.addCommentary('Favorite cleared.');
      }
    },

    addCommentary(message) {
      const newCommentary = [message, ...this.commentary];
      this.commentary = newCommentary.slice(0, MAX_LOG_ITEMS);
    },
  },
});
