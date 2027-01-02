import { intentions, worlds, tempos, periods, displays } from "./environment";
import type { Mix } from "./data";
import { moods } from "./score";
export function Choice({
  name,
  value,
  options,
  set,
}: {
  name: string;
  value: string;
  options: string[];
  set: (value: string) => void;
}) {
  return (
    <label>
      {name}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
export function Customize({
  mix: c,
  change,
  display,
  setDisplay,
}: {
  mix: Mix;
  change: (p: Partial<Mix>) => void;
  display: string;
  setDisplay: (v: string) => void;
}) {
  const m = moods[c.mood];
  return (
    <>
      <Choice
        name="World"
        value={c.world}
        options={worlds}
        set={(world) => change({ world })}
      />
      <Choice
        name="Presentation"
        value={display}
        options={displays}
        set={setDisplay}
      />
      <Choice
        name="Intention"
        value={c.intent}
        options={intentions}
        set={(intent) => change({ intent })}
      />
      <Choice
        name={m.bpm ? "Tempo" : "Evolution"}
        value={c.tempo}
        options={tempos}
        set={(tempo) => change({ tempo })}
      />
      {c.tempo === "Custom" && (
        <label>
          {c.speed} {m.bpm ? "BPM" : "% speed"}
          <input
            aria-label={m.bpm ? "Beats per minute" : "Evolution percent"}
            aria-valuetext={
              c.speed + (m.bpm ? " beats per minute" : " percent speed")
            }
            type="range"
            min={30}
            max={180}
            value={c.speed}
            onChange={(e) => change({ speed: +e.target.value })}
          />
        </label>
      )}
      <small className="hint">
        {m.bpm
          ? `Tempo sets ${m.name}’s pulse at ${m.bpm} BPM by default. `
          : "Tempo sets how quickly the harmony evolves. "}
        Adaptive tempo follows Energy; Custom sets{" "}
        {m.bpm ? "beats per minute" : "evolution speed"} directly.
        {display === "Audio only"
          ? " Audio only removes the canvas; sound and controls stay."
          : ""}
      </small>
      <Choice
        name="Time of day"
        value={c.day}
        options={periods}
        set={(day) => change({ day })}
      />
      {c.day !== "Off" && (
        <p>
          Adjusts brightness, warmth, density and movement gradually. Sleep and
          Focus adapt less. Only Adaptive tempo follows energy.
        </p>
      )}
      {(["energy", "presence", "influence"] as const).map((k) =>
        k === "influence" && c.day === "Off" ? null : (
          <label key={k}>
            {k === "influence"
              ? "Time influence"
              : k === "energy"
                ? "Energy"
                : "Instrument presence"}
            <input
              type="range"
              min={0}
              max={100}
              aria-valuetext={Math.round(c[k] * 100) + "%"}
              value={Math.round(c[k] * 100)}
              onChange={(e) => change({ [k]: +e.target.value / 100 })}
            />
          </label>
        ),
      )}
      <small className="hint">
        Energy shapes density, movement, strike strength, pad, bass and
        percussion weight and Adaptive tempo. Instrument presence weights
        articulated phrases.
        {!m.gap
          ? " This mood has no articulated phrases, so presence is inaudible here."
          : ""}
      </small>
      <label>
        Variation seed
        <input
          type="number"
          min="0"
          max="4294967295"
          key={c.seed}
          defaultValue={c.seed}
          onBlur={(e) => {
            if (e.target.value && e.target.validity.valid)
              change({ seed: +e.target.value });
            else e.target.value = String(c.seed);
          }}
        />
      </label>
      <button
        onClick={() =>
          change({ seed: crypto.getRandomValues(new Uint32Array(1))[0] })
        }
      >
        New variation
      </button>
    </>
  );
}
