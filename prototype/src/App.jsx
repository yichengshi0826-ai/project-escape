import { useEffect, useState } from "react";

const channels = [
  {
    id: "fashion",
    number: "01",
    label: "FASHION",
    kind: "Garment archive",
    coordinates: { left: 15.1, top: 3.2, width: 39.3, height: 45.4 },
    object: "Obscured black garment bag",
    signal: "BLACK GARMENT / ARCHIVE",
    note: "A private index of silhouettes, fabrics, runway memories, and styling references.",
    entries: ["Rick Owens trace", "plastic garment evidence", "black material studies"],
  },
  {
    id: "ai",
    number: "02",
    label: "AI",
    kind: "Model card",
    coordinates: { left: 55.1, top: 4.1, width: 16.9, height: 39.4 },
    object: "Signal cassette / waveform plate",
    signal: "PULSAR_027 / READY",
    note: "Experiments, interfaces, model notes, tools, and strange machine taste.",
    entries: ["interface sketches", "model notes", "unknown pleasures signal"],
  },
  {
    id: "philosophy",
    number: "03",
    label: "PHILOSOPHY",
    kind: "Annotated fragment",
    coordinates: { left: 74.9, top: 7.4, width: 20.1, height: 45.8 },
    object: "Clipped marginalia sheet",
    signal: "NOTE 27 / STYLE AS CHOICE",
    note: "Questions, marginal notes, quotations, and ideas that keep refusing to sit still.",
    entries: ["style as choice", "marginalia", "systems of taste"],
  },
  {
    id: "music",
    number: "04",
    label: "MUSIC",
    kind: "Sound archive",
    coordinates: { left: 10.3, top: 49.4, width: 34.3, height: 35.8 },
    object: "Disc case / waveform slip",
    signal: "MINIDISC_04 / LINKED",
    note: "Songs, playlists, club memory, texture, rhythm, and the private weather of listening.",
    entries: ["On Sight", "Long Time", "New Patek"],
  },
  {
    id: "game",
    number: "05",
    label: "GAME",
    kind: "Game archive",
    coordinates: { left: 50.4, top: 44.1, width: 24.2, height: 42.5 },
    object: "Transparent save-file hardware",
    signal: "SAVE FILE 05 / LOADED",
    note: "Games, systems, save files, mechanics, worlds, and the private rhythm of play.",
    entries: ["Naraka", "save rituals", "input memory"],
  },
  {
    id: "profile",
    number: "06",
    label: "PROFILE",
    kind: "Identity archive",
    coordinates: { left: 74.1, top: 57.2, width: 23.5, height: 32.4 },
    object: "Transparent ID dossier",
    signal: "IDENTITY CARD / OWNER",
    note: "Name, contact, personal information, and a small dossier of who is operating this system.",
    entries: ["Y.S.", "identity card", "contact index"],
  },
];

const channelMap = Object.fromEntries(channels.map((channel) => [channel.id, channel]));

export function App() {
  const [activeId, setActiveId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: false });

  const activeChannel = channelMap[openId || activeId] || null;
  const openChannel = openId ? channelMap[openId] : null;
  const focusCenter = openChannel
    ? {
        x: openChannel.coordinates.left + openChannel.coordinates.width / 2,
        y: openChannel.coordinates.top + openChannel.coordinates.height / 2,
      }
    : { x: 50, y: 50 };

  useEffect(() => {
    const handleKeyDown = (event) => {
      const numeric = Number(event.key);
      if (numeric >= 1 && numeric <= channels.length) {
        const channel = channels[numeric - 1];
        setActiveId(channel.id);
        setOpenId(channel.id);
      }
      if (event.key === "Escape") {
        setOpenId(null);
        setActiveId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main
      className="app-shell"
      onMouseEnter={() => setCursor((value) => ({ ...value, visible: true }))}
      onMouseLeave={() => setCursor((value) => ({ ...value, visible: false }))}
      onMouseMove={(event) => setCursor({ x: event.clientX, y: event.clientY, visible: true })}
    >
      <div
        aria-hidden="true"
        className={cursor.visible ? "cursor-sight is-visible" : "cursor-sight"}
        style={{ "--cursor-x": `${cursor.x}px`, "--cursor-y": `${cursor.y}px` }}
      />

      <section
        aria-label="Object Index Atelier homepage"
        className={openChannel ? "index-stage has-open-channel" : "index-stage"}
        style={{
          "--focus-x": `${focusCenter.x}%`,
          "--focus-y": `${focusCenter.y}%`,
        }}
      >
        <div aria-hidden="true" className="source-plate" />
        <div aria-hidden="true" className="soft-scan" />
        <div aria-hidden="true" className="stage-dim" />

        {channels.map((channel) => (
          <button
            aria-label={`Open ${channel.label} channel`}
            className={[
              "object-hotspot",
              channel.id === activeId ? "is-active" : "",
              channel.id === openId ? "is-open" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            key={channel.id}
            onClick={() => {
              setActiveId(channel.id);
              setOpenId(channel.id);
            }}
            onFocus={() => setActiveId(channel.id)}
            onMouseEnter={() => setActiveId(channel.id)}
            onMouseLeave={() => {
              if (!openId) setActiveId(null);
            }}
            style={{
              "--left": `${channel.coordinates.left}%`,
              "--top": `${channel.coordinates.top}%`,
              "--width": `${channel.coordinates.width}%`,
              "--height": `${channel.coordinates.height}%`,
            }}
            type="button"
          >
            <span className="hotspot-ring" />
            <span className="hotspot-trace" />
            <span className="hotspot-label">
              <span>{channel.number}</span>
              {channel.label}
            </span>
            <span className="open-mark">OPEN</span>
          </button>
        ))}

        {activeChannel ? (
          <aside className="object-readout" aria-live="polite">
            <span className="eyebrow">CURRENT OBJECT</span>
            <div className="readout-row">
              <strong>{activeChannel.number}</strong>
              <h1>{activeChannel.label}</h1>
            </div>
            <p>{activeChannel.kind}</p>
            <dl>
              <div>
                <dt>OBJECT</dt>
                <dd>{activeChannel.object}</dd>
              </div>
              <div>
                <dt>SIGNAL</dt>
                <dd>{activeChannel.signal}</dd>
              </div>
            </dl>
          </aside>
        ) : null}

        {openChannel ? (
          <section aria-label={`${openChannel.label} channel preview`} className="channel-room">
            <button
              className="room-close"
              onClick={() => {
                setOpenId(null);
                setActiveId(null);
              }}
              type="button"
            >
              RETURN INDEX
            </button>

            <div className="room-lockup">
              <span className="eyebrow">CHANNEL {openChannel.number}</span>
              <h2>{openChannel.label}</h2>
              <p>{openChannel.note}</p>
            </div>

            <div className="room-meta">
              <dl>
                <div>
                  <dt>OBJECT</dt>
                  <dd>{openChannel.object}</dd>
                </div>
                <div>
                  <dt>SIGNAL</dt>
                  <dd>{openChannel.signal}</dd>
                </div>
                <div>
                  <dt>STATE</dt>
                  <dd>ROOM SKELETON / PHASE 01</dd>
                </div>
              </dl>
              <ol aria-label={`${openChannel.label} entries`}>
                {openChannel.entries.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ol>
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}
