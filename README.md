# Insider One Racing Club

A Vue and Pinia horse-racing tournament simulation. Generate a six-race card,
watch each race run, select a favorite, and review results and commentary.

## Run Locally

```bash
npm install
npm run dev
```

## About the Code

### 1. Race mechanics formula

The formula lives in [`src/utils/raceMechanics.js`](src/utils/raceMechanics.js#L24-L94),
especially `calculateRaceTime` on approximately lines 25-70.

For a condition value converted to `c = condition / 100`:

```text
conditionBoost = 0.82 + (c * 0.36)
staminaPenalty = 1 + (((distance - 1200) / 1000) * (1 - c) * 0.18)
speed = (15.2 * conditionBoost * startLuck * strideLuck * upsetLuck) / staminaPenalty
time = distance / speed
```

Higher-condition horses are faster and lose less speed over longer distances.
Bounded start and stride randomness, plus a 9% upset chance, mean condition is
important without making results guaranteed. New condition scores are generated
from 35 to 100 in [`src/data/horses.js`](src/data/horses.js#L47-L60).

### 2. A design decision I am proud of, and one I would revisit

**Proud of:** I separated the result calculation from its animation in
[`src/utils/raceMechanics.js`](src/utils/raceMechanics.js#L72-L119). `simulateRace`
determines finish positions from race times; `attachVisualTimings` then maps
those known results into display durations. The animation cannot accidentally
change the winner.

**Would revisit:** [`src/stores/raceStore.js`](src/stores/raceStore.js#L137-L169)
replaces every active runner object on every animation frame in `tick`. This is
simple for ten lanes, but couples simulation progress to frequent reactive UI
updates. I would move toward computed/interpolated rendering or a more compact
race clock model before growing the field size.

### 3. What breaks first at 10x scale

`tick` in [`src/stores/raceStore.js`](src/stores/raceStore.js#L137-L169), driven
by the `requestAnimationFrame` loop in
[`src/components/TrackBoard.vue`](src/components/TrackBoard.vue#L72-L98), would
break first. It maps and writes the current runner collection each frame, which
is acceptable for 10 runners but wasteful for 200. More importantly, that
browser-local loop is not an authoritative timeline for multiplayer spectators;
clients could not reliably observe the same race state.

### 4. First thing I would tell a new teammate

The Pinia store is the source of truth, and a race's outcome is decided when it
starts, not while the markers move. Start with
[`src/stores/raceStore.js`](src/stores/raceStore.js#L73-L302) and then read
[`src/utils/raceMechanics.js`](src/utils/raceMechanics.js#L24-L119) before
changing the UI.

## About My Process

### 1. Hardest part and approach

The hardest part was making condition matter while keeping races interesting to
watch. I approached it by giving condition two effects (speed and long-distance
fatigue), adding bounded randomness for upsets, and keeping visual timing
separate from the simulated result.

### 2. Assumptions where the spec was silent

- A tournament has six sequential distances, defined in
  [`src/utils/raceMechanics.js`](src/utils/raceMechanics.js#L1).
- Each race has ten randomly selected entrants, set in
  [`src/stores/raceStore.js`](src/stores/raceStore.js#L74-L95).
- This is a single-browser simulation with no backend, login, or synchronized
  spectator sessions.
- Generating a new card may randomize horse condition again rather than preserve
  form between tournaments.

### 3. What I cut and what I would build with another week

I did not build saved tournaments, deterministic race replays, multiplayer
spectating, or automated simulation tests. With another week, I would first add
seeded simulations and tests for rankings/pause/resume, then add persisted or
server-authoritative race sessions so spectator support has a reliable base.

## About My AI Workflow

### 1. Delegated decisions versus my decisions

I used AI mainly for visual and wording ideas: a starting point for the
horse-and-rider marker, panel labels such as `Next Race`, and possible branding
names. At the beginning of the case study, AI also gave me a to-do list for
breaking the work into race logic, state management, interface panels, and
final checks, and I followed that list while building the app. The horse visual
became the inline SVG component in
[`src/components/HorseMarker.vue`](src/components/HorseMarker.vue#L10-L29).
I owned the race formula, application behavior, and final UI choices, and I
checked the README explanations against the actual source.

### 2. A suggestion I rejected

AI suggested determining the winner from whichever animated runner crossed the
finish line first. I did not follow that approach because animation frames can
vary by device or paused tab, so UI timing should not control the result.
Instead, `simulateRace` calculates and ranks results first, then
`attachVisualTimings` only animates that fixed order:
[`src/utils/raceMechanics.js`](src/utils/raceMechanics.js#L72-L119) and
[`src/stores/raceStore.js`](src/stores/raceStore.js#L97-L169).

### 3. Where AI misled me and how I caught it

An early horse-icon idea behaved like one fixed-color logo. That looks fine in
isolation, but it does not work in a race where the runners must be visually
distinct. I caught this while connecting the marker to the runner data and made
the SVG accept a `color` prop instead:
[`src/components/HorseMarker.vue`](src/components/HorseMarker.vue#L1-L29) and
[`src/components/TrackBoard.vue`](src/components/TrackBoard.vue#L131-L157).
