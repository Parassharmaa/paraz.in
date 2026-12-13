"use client";

import { useEffect, useState } from "react";

// A quiet electric piano loop. Schedule one bar at a time on the audio clock.
const chords = [
  [48, 55, 59, 64, 71],
  [45, 52, 55, 60, 67],
  [41, 48, 52, 57, 64],
  [43, 50, 53, 57, 62],
];
function play() {
  const context = new AudioContext();
  let bar = 0;
  let next = context.currentTime;
  function schedule() {
    if (next > context.currentTime + 0.35) return;
    next = Math.max(next, context.currentTime);
    const chord = chords[bar % chords.length];
    for (const [beat, degree] of [
      [0, 0],
      [0.5, 1],
      [1, 2],
      [1.5, 3],
      [2.5, 4],
      [3, bar % 2 ? 3 : 2],
    ]) {
      const start = next + beat * 0.8;
      const tone = context.createOscillator();
      tone.frequency.value = 440 * 2 ** ((chord[degree] - 69) / 12);
      const volume = context.createGain();
      volume.gain.setValueAtTime(0, start);
      volume.gain.linearRampToValueAtTime(
        degree === 0 ? 0.065 : 0.034,
        start + 0.05,
      );
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 3.8);
      tone.connect(volume).connect(context.destination);
      tone.start(start);
      tone.stop(start + 4);
    }
    next += 3.2;
    bar++;
  }
  schedule();
  const timer = window.setInterval(schedule, 200);
  return {
    stop() {
      clearInterval(timer);
      void context.close();
    },
  };
}

export function SoundSwitch() {
  const [player, setPlayer] = useState<ReturnType<typeof play> | null>(null);
  useEffect(() => () => player?.stop(), [player]);
  return (
    <button
      type="button"
      className="sound"
      aria-pressed={!!player}
      onClick={() => setPlayer(player ? null : play())}
    >
      <span className="wave" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      Sound {player ? "on" : "off"}
    </button>
  );
}
