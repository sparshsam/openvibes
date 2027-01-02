import url from "./worklet.ts?worker&url";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  Headphones,
  Compass,
  SlidersHorizontal,
  Library,
  Settings,
  Play,
  Pause,
  Square,
  Timer,
  ChevronDown,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
} from "lucide-react";
import { World } from "./World";
import { Customize, Choice } from "./Customization";
import { worlds } from "./environment";
import { SnapshotStore, discover } from "./session";
import { Player } from "./player";
import { moods, controls, layers } from "./score";
import { defaults, decode, factory, type State, type Mix } from "./data";
import {
  elapsedDelta,
  installGuidance,
  matches,
  themeColor,
  updateNeedsConfirm,
} from "./experience";
import { identityFor, searchText } from "./identity";
import { paletteFor } from "./dsp-arrangements";
import { journeys, journeyDuration, journeyPosition } from "./journeys";
import "./style.css";
import "./experience.css";
const store = new SnapshotStore(),
  player = new Player(import.meta.env.DEV ? "/src/worklet.ts" : url),
  pages = ["Listen", "Explore", "Mixer", "My Mixes", "Settings"],
  icons = [Headphones, Compass, SlidersHorizontal, Library, Settings];
let initial = defaults,
  warning = "";
try {
  const raw = store.read(localStorage);
  if (raw) initial = decode(raw);
} catch {
  warning =
    "Local data unavailable or damaged. Using defaults. Export changes for safekeeping.";
}
const clock = (s: number) =>
  [Math.floor(s / 60), Math.floor(s % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
function Slider({
  name,
  value,
  set,
}: {
  name: string;
  value: number;
  set: (x: number) => void;
}) {
  return (
    <input
      type="range"
      aria-label={name}
      aria-valuetext={Math.round(value * 100) + "%"}
      min="0"
      max="100"
      style={{ backgroundSize: value * 100 + "% 100%" }}
      value={Math.round(value * 100)}
      onChange={(e) => set(+e.target.value / 100)}
    />
  );
}
function App() {
  const [s, set] = useState(initial),
    [page, go] = useState(0),
    [playing, play] = useState(false),
    [elapsed, time] = useState(0),
    [msg, say] = useState(""),
    [err, fail] = useState(warning),
    [dim, darken] = useState(false),
    [modal, show] = useState(""),
    [edit, select] = useState(-1),
    [online, network] = useState(navigator.onLine),
    [install, offer] = useState<null | (() => void)>(null),
    [installed, installDone] = useState(false),
    [swReady, swSet] = useState(false),
    [notice, notify] = useState(""),
    [switching, suppress] = useState(false);
  const [query, search] = useState(""),
    [immersive, immerse] = useState(false),
    [journey, setJourney] = useState<{
      id: string;
      seconds: number;
      last: number;
    } | null>(null);
  const caps = player.adapter.caps;
  const guidance = installGuidance({
    standalone: caps.standalone,
    installed,
    promptAvailable: !!install,
    ios: caps.ios,
  });
  const transport = useRef({ previous: () => {}, next: () => {} });
  const screen = useRef<HTMLDialogElement>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    main = useRef<HTMLElement>(null),
    last = useRef(0.32),
    regWait = useRef<ServiceWorkerRegistration | null>(null);
  const c = s.current,
    m = moods[c.mood],
    palette = paletteFor(m.id);
  function patch(p: Partial<State>, erase = false) {
    const next = { ...s, ...p };
    set(next);
    player.state = next;
    if (
      p.current ||
      p.volume !== undefined ||
      p.fade !== undefined ||
      p.minutes !== undefined ||
      p.eco !== undefined
    )
      player.send();
    try {
      if (!store.save(localStorage, erase ? null : JSON.stringify(next)))
        return fail(
          "Another tab changed your library. Export this tab’s changes and reload before editing further.",
        );
    } catch {
      return fail(
        "Could not save on this device. Export a backup in Settings.",
      );
    }
    return true;
  }
  function change(p: Partial<Mix>) {
    patch({ current: { ...c, ...p } });
  }
  function pickTheme(theme: string) {
    if (theme === s.theme) return;
    // Suppress transitions for one paint at the palette boundary.
    suppress(true);
    patch({ theme });
    requestAnimationFrame(() => requestAnimationFrame(() => suppress(false)));
  }
  function navigate(i: number) {
    go(i);
    darken(false);
    requestAnimationFrame(() => main.current?.focus());
  }
  function load(current: Mix, index = -1) {
    setJourney(null);
    select(index);
    show("");
    search("");
    patch({ current });
    navigate(0);
  }
  function startJourney(item: (typeof journeys)[number]) {
    const index = moods.findIndex((x) => x.id === item.segments[0]?.mood);
    if (index < 0) return;
    select(-1);
    show("");
    search("");
    patch({ current: factory(index) });
    setJourney({ id: item.id, seconds: 0, last: elapsed });
    navigate(0);
  }
  function save(saved: Mix[], i: number) {
    if (patch({ saved, current: saved[i] })) say("Saved on this device.");
    select(i);
  }
  transport.current = {
    previous: () => load(factory((c.mood + moods.length - 1) % moods.length)),
    next: () => load(factory((c.mood + 1) % moods.length)),
  };
  useEffect(() => {
    player.state = initial;
    window.addEventListener("storage", (e) => {
      if (e.key === "openvibes" || e.key === null)
        fail("Library changed in another tab. Reload to use those changes.");
    });
    const tick = window.setInterval(() => {
      if (player.active && player.state.current.day === "Local clock")
        player.send();
    }, 60000);
    const wake = () => {
      player.reconcileTimer();
    };
    window.addEventListener("focus", wake);
    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && screen.current?.open)
        screen.current.close();
    });
    document.addEventListener("visibilitychange", () => {
      document.body.classList.toggle("hidden", document.hidden);
      if (!document.hidden) {
        player.reconcileTimer();
        player.adapter.recoverAudioSession(player.active);
        player.adapter.refresh();
      }
    });
    window.addEventListener("pageshow", () => {
      player.reconcileTimer();
      player.adapter.recoverAudioSession(player.active);
      player.adapter.refresh();
    });
    player.update = (active, t, error, notice) => {
      play(active);
      if (t !== undefined) time(t);
      if (error) fail(error);
      if (notice) say(notice);
    };
    window.addEventListener("pagehide", () => player.reset());
    window.addEventListener("online", () => network(true));
    window.addEventListener("offline", () => network(false));
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      offer(() => () => {
        offer(null);
        void (e as Event & { prompt: () => Promise<void> })
          .prompt()
          .catch(() => {});
      });
    });
    window.addEventListener("appinstalled", () => {
      offer(null);
      installDone(true);
      say("OpenVibes installed.");
    });
    if (import.meta.env.PROD) {
      if ("serviceWorker" in navigator)
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            regWait.current = reg;
            swSet(true);
            const status = () => {
              if (reg.waiting && navigator.serviceWorker.controller)
                notify("Update available");
              if (reg.installing?.state === "redundant")
                notify("Offline update failed. Reconnect and reload.");
            };
            function watch() {
              reg.installing?.addEventListener("statechange", status);
              status();
            }
            watch();
            reg.onupdatefound = watch;
          })
          .catch(() => notify("Offline setup failed. Reconnect and reload."));
      else notify("Offline installation unavailable in this browser.");
    }
    player.adapter.attachHandlers({
      play: () => void player.play(),
      pause: () => player.pause(),
      stop: () => player.pause(true),
      previous: () => transport.current.previous(),
      next: () => transport.current.next(),
    });
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("focus", wake);
      player.adapter.release();
    };
  }, []);
  useEffect(() => {
    const light = matchMedia("(prefers-color-scheme: light)");
    const apply = () => {
      const color = themeColor(s.theme, light.matches);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", color);
      document.body.style.background = color;
    };
    apply();
    if (s.theme !== "System") return;
    light.addEventListener("change", apply);
    return () => light.removeEventListener("change", apply);
  }, [s.theme]);
  useEffect(() => {
    player.adapter.setMetadata({
      title: c.name,
      artist: "OpenVibes",
      album: c.world,
      artwork: [
        {
          src: location.origin + "/192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: location.origin + "/512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
    });
    player.adapter.refresh();
  }, [c.name, c.world]);
  useEffect(() => {
    if (!playing) return;
    // WebKit clears Media Session registrations when playback starts; reapply
    // immediately and once more after the Now Playing session settles.
    player.adapter.refresh();
    const settle = setTimeout(() => player.adapter.refresh(), 450);
    return () => clearTimeout(settle);
  }, [playing, c.name, c.world]);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (modal && !el.open) el.showModal();
    else if (!modal && el.open) el.close();
  }, [modal]);
  const activeJourney = journey
    ? journeys.find((j) => j.id === journey.id)
    : undefined;
  const journeyState =
    activeJourney && journey
      ? journeyPosition(activeJourney, journey.seconds / 60)
      : undefined;
  useEffect(() => {
    if (!journey || !activeJourney) return;
    const { delta, last } = elapsedDelta(journey.last, elapsed);
    const seconds = journey.seconds + delta;
    const position = journeyPosition(activeJourney, seconds / 60);
    if (position.finished) {
      if (delta > 0) {
        setJourney(null);
        say("Journey complete.");
      }
      return;
    }
    if (position.moodIndex >= 0 && position.moodIndex !== c.mood) {
      select(-1);
      patch({ current: factory(position.moodIndex) });
    }
    if (delta > 0 || last !== journey.last)
      setJourney({ ...journey, seconds, last });
  }, [elapsed, journey, activeJourney]);
  const volume = (
    <div className="volume">
      <button
        aria-label={s.volume ? "Mute" : "Unmute"}
        onClick={() => {
          if (s.volume) last.current = s.volume;
          patch({ volume: s.volume ? 0 : last.current });
        }}
      >
        {s.volume ? <Volume2 /> : <VolumeX />}
      </button>
      <Slider
        name="Master volume"
        value={s.volume}
        set={(volume) => patch({ volume })}
      />
      <small>{Math.round(s.volume * 100)}%</small>
    </div>
  );
  const timer = (
    <button className="pill" onClick={() => show("Sleep timer")}>
      <Timer />
      {s.minutes
        ? clock(Math.max(0, s.minutes * 60 - elapsed)) + " left"
        : "Sleep timer"}
    </button>
  );
  const toggle = (
    <button
      className="play"
      aria-label={playing ? "Pause" : "Play"}
      onClick={() => (playing ? player.pause() : void player.play())}
    >
      {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
    </button>
  );
  const stop = (
    <button aria-label="Stop" onClick={() => player.pause(true)}>
      <Square />
    </button>
  );
  const list = (
    <>
      {" "}
      <label>
        Find a mood
        <input
          type="search"
          placeholder="Mood, intention, world or feeling"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="row">
        <button
          className="solid"
          onClick={() =>
            load(discover(crypto.getRandomValues(new Uint32Array(1))[0]))
          }
        >
          Discover a blend
        </button>
        <button onClick={() => search(c.world)}>More in {c.world}</button>
      </div>
      {(identityFor(c.id)?.related.length ?? 0) > 0 && (
        <div className="row related">
          <small>Related to {c.name}:</small>
          {(identityFor(c.id)?.related ?? []).map((id) => {
            const index = moods.findIndex((x) => x.id === id);
            return index >= 0 ? (
              <button key={id} onClick={() => load(factory(index))}>
                {moods[index].name}
              </button>
            ) : null;
          })}
        </div>
      )}
      <div className="collection">
        {moods.map(
          (item, i) =>
            matches(query, [
              item.name,
              item.intent,
              item.description,
              item.world,
              item.voice,
              searchText(item.id),
            ]) && (
              <button
                key={i}
                aria-current={i === c.mood ? "true" : undefined}
                onClick={() => load(factory(i))}
              >
                <span
                  className="orb"
                  style={{ filter: "hue-rotate(" + item.hue + "deg)" }}
                />
                <span>
                  {item.name}
                  <small>
                    {item.world} · {item.voice}
                  </small>
                  <small>{item.description}</small>
                  <small>{identityFor(item.id)?.personality.join(" · ")}</small>
                </span>
                {i === c.mood && <Check aria-label="Current mood" />}
              </button>
            ),
        )}
      </div>
    </>
  );
  const timers = (
    <>
      <div className="row">
        {[0, 15, 30, 45, 60, 90, 120].map((minutes) => (
          <button
            key={minutes}
            aria-pressed={s.minutes === minutes}
            onClick={() => patch({ minutes })}
          >
            {minutes ? minutes + " min" : "Off"}
          </button>
        ))}
      </div>
      {(["minutes", "fade"] as const).map((k) => (
        <label key={k}>
          {k === "minutes" ? "Total minutes (0 for off)" : "Fade in seconds"}
          <input
            type="number"
            min={k === "minutes" ? 0 : 1}
            max={k === "minutes" ? 1440 : 3600}
            key={s[k]}
            defaultValue={s[k]}
            onBlur={(e) => {
              if (e.target.value && e.target.validity.valid)
                patch({ [k]: +e.target.value });
              else e.target.value = String(s[k]);
            }}
          />
        </label>
      ))}
      <p>
        Counts from session start, excluding pauses. Shorter sessions fade from
        the start.
      </p>
    </>
  );
  return (
    <div
      className={[
        s.theme,
        dim ? "dim" : "",
        s.eco || s.motion === "Static" || s.display === "Static" || !playing
          ? "still"
          : "",
        s.display === "Audio only" ? "audio-only" : "",
        switching ? "theme-switching" : "",
      ].join(" ")}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <strong>
          <AudioLines />
          OpenVibes
        </strong>
        <nav aria-label="Main">
          {pages.map((p, i) => {
            const Icon = icons[i];
            return (
              <button
                key={p}
                aria-current={page === i ? "page" : undefined}
                onClick={() => navigate(i)}
              >
                <Icon />
                {p}
              </button>
            );
          })}
        </nav>
        <button
          aria-label={dim ? "Restore brightness" : "Dim listening view"}
          aria-pressed={dim}
          onClick={() => {
            go(0);
            darken(!dim);
          }}
        >
          {dim ? <Sun /> : <Moon />}
        </button>
      </header>
      {(!online || (notice && notice !== "Update available") || msg) && (
        <aside role="status">
          {!online && "Offline · "}
          {notice !== "Update available" && notice} {msg}
          {msg && (
            <button aria-label="Dismiss" onClick={() => say("")}>
              <X />
            </button>
          )}
        </aside>
      )}
      {err && (
        <aside role="alert">
          {err}
          <button aria-label="Dismiss error" onClick={() => fail("")}>
            <X />
          </button>
        </aside>
      )}
      <main
        id="main"
        ref={main}
        tabIndex={-1}
        className={page ? "panel" : "listen"}
      >
        {!page ? (
          <>
            {!immersive && s.display !== "Audio only" && (
              <World state={s} playing={playing} player={player} hue={m.hue} />
            )}
            <section>
              <button className="eyebrow" onClick={() => show("Choose a mood")}>
                {c.world} · Mood <ChevronDown />
              </button>
              <h1>{c.name}</h1>
              <p>{m.description}</p>
              {activeJourney && journeyState && (
                <div className="journey-active">
                  <small>
                    Journey · {activeJourney.name} · {journeyState.index + 1}/
                    {activeJourney.segments.length} ·{" "}
                    {Math.ceil(journeyState.remainingMinutes)} min left
                  </small>
                  <progress
                    max="1"
                    value={journeyState.progress}
                    aria-label={`${activeJourney.name} journey progress`}
                  />
                  <button className="pill" onClick={() => setJourney(null)}>
                    End journey
                  </button>
                </div>
              )}
              <div className="transport">
                <button
                  aria-label="Previous mood"
                  onClick={() =>
                    load(factory((c.mood + moods.length - 1) % moods.length))
                  }
                >
                  <ChevronLeft />
                </button>
                {toggle}
                <button
                  aria-label="Next mood"
                  onClick={() => load(factory((c.mood + 1) % moods.length))}
                >
                  <ChevronRight />
                </button>
              </div>
              {volume}
              <div className="row">
                {timer}
                <button className="pill" onClick={() => navigate(2)}>
                  <SlidersHorizontal />
                  Customize
                </button>
              </div>
              <div className="row">
                <button onClick={() => show("Environment")}>
                  {c.intent} · {c.tempo}
                </button>
                {s.display !== "Audio only" && (
                  <button
                    onClick={() => {
                      immerse(true);
                      if (!screen.current?.open) screen.current?.showModal();
                      void screen.current
                        ?.requestFullscreen?.()
                        .catch(() => {});
                    }}
                  >
                    Immerse
                  </button>
                )}
                <small>
                  {playing ? "Playing" : elapsed ? "Paused" : "Ready"} ·{" "}
                  {clock(elapsed)}
                </small>
                {(playing || elapsed > 0) && stop}
              </div>
            </section>
          </>
        ) : (
          <>
            <h1>{pages[page]}</h1>
            {page === 1 && (
              <>
                {list}
                <h2>Journeys</h2>
                <p className="hint">
                  Curated runs of moods that advance in rendered listening time.
                  Start one, then press Play. Journeys are not saved.
                </p>
                <div className="journeys">
                  {journeys.map((item) => (
                    <article key={item.id}>
                      <b>{item.name}</b>
                      <small>
                        {journeyDuration(item)} min ·{" "}
                        {item.segments
                          .map(
                            (segment) =>
                              moods.find((x) => x.id === segment.mood)?.name ??
                              segment.mood,
                          )
                          .join(" → ")}
                      </small>
                      <p>{item.description}</p>
                      <button
                        className="pill"
                        aria-label={`${journey?.id === item.id ? "Restart" : "Start"} journey ${item.name}`}
                        onClick={() => startJourney(item)}
                      >
                        {journey?.id === item.id
                          ? "Restart journey"
                          : "Start journey"}
                      </button>
                    </article>
                  ))}
                </div>
              </>
            )}
            {page === 2 && (
              <>
                <div className="row">
                  <b>{c.name}</b>
                  <button
                    onClick={() => {
                      select(-1);
                      patch({ current: factory(c.mood) });
                    }}
                  >
                    Reset {m.name}
                  </button>
                  <button className="solid" onClick={() => show("Save mix")}>
                    Save mix
                  </button>
                  {edit >= 0 && (
                    <button onClick={() => save(s.saved.with(edit, c), edit)}>
                      Update saved mix
                    </button>
                  )}
                </div>
                <details>
                  <summary>World, tempo and time of day</summary>
                  <Customize
                    mix={c}
                    change={change}
                    display={s.display}
                    setDisplay={(display) => patch({ display })}
                  />
                </details>
                <h2>Character</h2>
                <p className="hint">
                  Intensity scales level, Complexity shapes phrase density,
                  harmonics and pad or percussion weight, Warmth filters
                  brightness, Motion deepens drift and stereo movement, Space
                  adds echo and reverb, and Environment balances enabled nature
                  and noise layers. Changes glide into the audio rather than
                  jumping.
                </p>
                <small className="hint">
                  {m.voice} lead
                  {palette?.color ? ` · ${palette.color} color` : ""}
                  {palette?.pad ? ` · ${palette.pad} pad` : ""}
                  {palette?.bass ? ` · ${palette.bass} bass` : ""}
                  {palette?.perc
                    ? ` · ${palette.perc.kit.length} percussion voices`
                    : ""}
                  {m.bpm ? ` · ${m.bpm} BPM pulse` : ""}
                  {m.gap
                    ? " · articulated phrases"
                    : " · no articulated phrases"}
                </small>
                {controls.map((name, i) => (
                  <label key={i}>
                    {name}
                    <Slider
                      name={name}
                      value={c.shape[i]}
                      set={(v) => change({ shape: c.shape.with(i, v) })}
                    />
                  </label>
                ))}
                {!c.enabled.some(
                  (on, i) => i >= 2 && on && c.levels[i] > 0,
                ) && (
                  <small className="hint">
                    No environmental layer is enabled; Environment has nothing
                    to balance yet. Enable a layer below to bring it in.
                  </small>
                )}
                <h2>Layers</h2>
                {layers.map((name, i) => (
                  <div className="layer" key={i}>
                    <button
                      aria-pressed={c.enabled[i]}
                      onClick={() =>
                        change({
                          enabled: c.enabled.with(i, !c.enabled[i]),
                          levels: c.levels.with(i, c.levels[i] || 0.35),
                        })
                      }
                    >
                      {name} · {c.enabled[i] ? "On" : "Off"}
                    </button>
                    <Slider
                      name={name}
                      value={c.levels[i]}
                      set={(v) =>
                        change({
                          levels: c.levels.with(i, v),
                          enabled: c.enabled.with(i, v > 0),
                        })
                      }
                    />
                  </div>
                ))}
              </>
            )}
            {page === 3 && (
              <>
                {!s.saved.length && (
                  <>
                    <p>
                      Save a blend of music and nature to return to it here.
                    </p>
                    <button className="solid" onClick={() => navigate(2)}>
                      Create a mix
                    </button>
                  </>
                )}
                {s.saved.map((item, i) => (
                  <article key={i}>
                    <button onClick={() => load(item, i)}>
                      <Headphones />
                      <span>
                        {item.name}
                        <small>
                          {moods[item.mood].name} · {item.world} · {item.tempo}
                          {edit === i ? " · Editing" : ""}
                        </small>
                      </span>
                    </button>
                    <div className="row">
                      <button
                        onClick={() => {
                          load(item, i);
                          navigate(2);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          const name = prompt("Rename mix", item.name)?.trim();
                          if (name && name.length <= 60)
                            patch({
                              saved: s.saved.with(i, { ...item, name }),
                              current: edit === i ? { ...c, name } : c,
                            });
                          else if (name) fail("Use at most 60 characters.");
                        }}
                      >
                        Rename
                      </button>
                      <button
                        onClick={() => {
                          if (s.saved.length >= 100)
                            return fail("Limit of 100 mixes reached.");
                          patch({
                            saved: [
                              ...s.saved,
                              {
                                ...item,
                                name: item.name.slice(0, 54) + " copy",
                              },
                            ],
                          });
                        }}
                      >
                        Duplicate
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Delete this saved mix?")) {
                            select(-1);
                            patch({ saved: s.saved.filter((_, j) => j !== i) });
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
                <button onClick={() => navigate(4)}>
                  Import or export in Settings
                </button>
              </>
            )}
            {page === 4 && (
              <>
                <h2>Offline and updates</h2>
                {guidance !== "installed" && (
                  <>
                    {install && guidance === "prompt" && (
                      <button className="solid" onClick={install}>
                        Install App
                      </button>
                    )}
                    {guidance === "prompt" && (
                      <p className="hint">
                        Adds OpenVibes to your home screen or app list. Playback
                        still starts manually and works offline after the first
                        load.
                      </p>
                    )}
                    {guidance === "ios" && (
                      <p>
                        To install on iPhone or iPad, open the Share menu in
                        Safari and choose Add to Home Screen. The installed app
                        launches without browser controls and keeps working
                        offline after the first load.
                      </p>
                    )}
                    {guidance === "browser" && (
                      <p>
                        To install, use your browser’s Install app or Add to
                        Home screen option. OpenVibes keeps working offline
                        after the first load.
                      </p>
                    )}
                  </>
                )}
                <p className="hint">
                  {guidance === "installed" ? "Installed app. " : ""}
                  {online
                    ? "You are online. "
                    : "You are offline; cached listening still works. "}
                  {s.saved.length
                    ? `${s.saved.length} saved ${s.saved.length === 1 ? "mix" : "mixes"} on this device.`
                    : "No saved mixes yet."}
                </p>
                {swReady && (
                  <button
                    onClick={async () => {
                      const reg = regWait.current;
                      if (!reg) return;
                      try {
                        await reg.update();
                        if (reg.waiting) notify("Update available");
                        else say("OpenVibes is up to date.");
                      } catch {
                        say("Could not check for updates offline.");
                      }
                    }}
                  >
                    Check for updates
                  </button>
                )}
                <h2>Appearance and motion</h2>
                <label>
                  Appearance
                  <select
                    value={s.theme}
                    onChange={(e) => pickTheme(e.target.value)}
                  >
                    {["Dark", "Light", "System"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Motion
                  <select
                    value={s.motion}
                    onChange={(e) => patch({ motion: e.target.value })}
                  >
                    <option>System</option>
                    <option>Static</option>
                  </select>
                </label>
                <small className="hint">
                  System follows your device’s reduced-motion setting. Static
                  holds the visuals still while audio continues.
                </small>
                <label>
                  Audio quality
                  <select
                    value={Number(s.eco)}
                    onChange={(e) => patch({ eco: !!+e.target.value })}
                  >
                    <option value="0">Full</option>
                    <option value="1">Low power</option>
                  </select>
                </label>
                <small className="hint">
                  Low power lowers visual resolution and frame rate and
                  simplifies detuned pad voices for lighter rendering.
                </small>
                <h2>Playback defaults</h2>
                <p>
                  Your current mix, volume and timer carry over. Playback always
                  starts manually.
                </p>
                {volume}
                {timers}
                <h2>Local data</h2>
                <p>
                  Preferences and mixes stay in this browser. No accounts or
                  tracking. Clearing site data removes your mixes.
                </p>
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(
                      new Blob([JSON.stringify(s)], {
                        type: "application/json",
                      }),
                    );
                    a.download = "openvibes.json";
                    document.body.append(a);
                    a.click();
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                    say("Backup exported.");
                  }}
                >
                  Export backup
                </button>
                <label>
                  Import backup
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      try {
                        if (file.size > 500000) throw Error();
                        const data = decode(await file.text());
                        if (
                          confirm(
                            "Stop playback and replace all preferences and mixes?",
                          )
                        ) {
                          player.reset();
                          select(-1);
                          setJourney(null);
                          if (patch(data)) say("Backup restored.");
                        }
                      } catch {
                        fail("Invalid or unsupported OpenVibes backup.");
                      }
                    }}
                  />
                </label>
                <button
                  onClick={() => {
                    if (confirm("Stop and erase all preferences and mixes?")) {
                      player.reset();
                      select(-1);
                      setJourney(null);
                      if (patch(defaults, true)) say("Local data erased.");
                    }
                  }}
                >
                  Erase local data
                </button>
                <button
                  onClick={async () => {
                    if (!("caches" in window))
                      return say("Offline cache is unavailable here.");
                    if (
                      confirm(
                        "Clear the offline cache? Reload online afterwards to re-cache.",
                      )
                    ) {
                      for (const k of await caches.keys())
                        if (k.startsWith("openvibes-")) await caches.delete(k);
                      say("Offline cache cleared.");
                    }
                  }}
                >
                  Clear offline cache
                </button>
                {caps.ios && (
                  <>
                    <h2>iPhone and iPad playback</h2>
                    <p>
                      On iPhone and iPad, playback continues when Safari is
                      backgrounded or the screen is locked, using the system
                      playback audio session. Control Centre and the lock screen
                      provide play, pause and stop, and offer previous/next mood
                      controls where the system exposes track skipping; iOS may
                      omit them or route them inconsistently. Tapping the active
                      lock-screen player may not reopen OpenVibes, so open it
                      from the Home Screen. Use the install guidance above to
                      add OpenVibes to your home screen.
                    </p>
                  </>
                )}
                <h2>OpenVibes by Kovina</h2>
                <p>
                  v0.3.0 candidate ·{" "}
                  <a href="/licenses.txt" target="_blank" rel="noopener">
                    GPL-3.0-only and third-party licenses
                  </a>
                </p>
                <p>
                  <a href="/privacy" target="_blank" rel="noopener">
                    Privacy
                  </a>{" "}
                  ·{" "}
                  <a href="/terms" target="_blank" rel="noopener">
                    Terms
                  </a>{" "}
                  ·{" "}
                  <a
                    href="https://github.com/sparshsam/openvibes"
                    target="_blank"
                    rel="noopener"
                  >
                    Source
                  </a>
                </p>
                <p>
                  Start with low device volume. Background playback depends on
                  your browser and operating system.
                </p>
              </>
            )}
          </>
        )}
      </main>
      {!!page && (
        <footer>
          {toggle}
          {stop}
          <button onClick={() => navigate(0)}>
            {c.name} · {clock(elapsed)}
          </button>
          {volume}
          {timer}
        </footer>
      )}
      {notice === "Update available" && (
        <details className="update">
          <summary>Update available</summary>
          <p>
            Apply the update now, or close all OpenVibes tabs after listening
            and reopen. Your saved library stays here.
          </p>
          <button
            onClick={() => {
              if (
                updateNeedsConfirm({
                  playing,
                  dialogOpen: !!modal || immersive,
                }) &&
                !confirm(
                  "Apply the update? OpenVibes reloads and playback stops.",
                )
              )
                return;
              const waiting = regWait.current?.waiting;
              if (!waiting) {
                window.location.reload();
                return;
              }
              navigator.serviceWorker.addEventListener(
                "controllerchange",
                () => window.location.reload(),
                { once: true },
              );
              waiting.postMessage("skip-waiting");
            }}
          >
            Apply update and reload
          </button>
          <button onClick={() => notify("")}>Later</button>
        </details>
      )}
      <dialog
        className="immersive"
        ref={screen}
        aria-label="Immersive world"
        onClose={() => {
          immerse(false);
          if (document.fullscreenElement) void document.exitFullscreen();
        }}
      >
        {immersive && (
          <>
            <World state={s} playing={playing} player={player} hue={m.hue} />
            <div className="row">
              <Choice
                name="World"
                value={c.world}
                options={worlds}
                set={(world) => change({ world })}
              />
              <button
                aria-label="Previous mood"
                onClick={() =>
                  load(factory((c.mood + moods.length - 1) % moods.length))
                }
              >
                <ChevronLeft />
              </button>
              {toggle}
              <button
                aria-label="Next mood"
                onClick={() => load(factory((c.mood + 1) % moods.length))}
              >
                <ChevronRight />
              </button>
              <button onClick={() => screen.current?.close()}>Exit</button>
            </div>
          </>
        )}
      </dialog>
      <dialog
        ref={dialog}
        onCancel={() => show("")}
        aria-label={modal || "Options"}
      >
        <div className="row">
          <h2>{modal}</h2>
          <button aria-label="Close" onClick={() => show("")}>
            <X />
          </button>
        </div>
        {modal === "Environment" ? (
          <>
            <Customize
              mix={c}
              change={change}
              display={s.display}
              setDisplay={(display) => patch({ display })}
            />
            <button onClick={() => show("")}>Done</button>
          </>
        ) : modal === "Choose a mood" ? (
          list
        ) : modal === "Save mix" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(
                new FormData(e.currentTarget).get("name"),
              ).trim();
              if (!name || s.saved.length >= 100) {
                fail("Enter a name and keep fewer than 100 saved mixes.");
              } else save([...s.saved, { ...c, name }], s.saved.length);
              show("");
            }}
          >
            <input
              name="name"
              aria-label="Mix name"
              required
              maxLength={60}
              defaultValue={c.name}
            />
            <button>Save</button>
          </form>
        ) : (
          <>
            {timers}
            <button className="solid" onClick={() => show("")}>
              Done
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
