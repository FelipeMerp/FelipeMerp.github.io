import {version} from "./challenges"
import {tr,useLanguage} from "./Language"
import { useEffect, useRef, useState } from "react";
type Props = { win: () => void };
function Solar({ win }: Props) {
  useLanguage();
  const [hits, score] = useState(0),
    [miss, warn] = useState(false);
  const hand = useRef<HTMLSpanElement>(null),
    position = useRef(0);
  const goal = [70, 27, 56][hits];
  useEffect(() => {
    let id = 0;
    const start = performance.now(), speed=[.0016,.0032,.0068][hits];
    position.current=2;
    function update(now: number) {
      position.current = 50 - 48 * Math.cos((now - start) * speed);
      if (hand.current) hand.current.style.left = position.current + "%";
      id = requestAnimationFrame(update);
    }
    id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [hits]);
  return (
    <>
      <small>{tr("COLLECTORS ONLINE　")}{tr(hits)} / 3</small>
      <div className="solarLine">
        <i style={{ left: goal - 10 + "%" }} />
        <span ref={hand}>☀</span>
      </div>
      <button
        className="confirm"
        onClick={() => {
          const ok = Math.abs(position.current - goal) <= 10;
          warn(!ok);
          if (ok) {
            if (hits === 2) win();
            else score(hits + 1);
          }
        }}
      >{tr("Capture pulse")}</button>
      <p role="status">
        {tr(miss
          ? "Outside the band. Wait for the next pass."
          : "Time the capture with the centre of the sun.")}
      </p>
    </>
  );
}
function Lunar({ win }: Props) {
  useLanguage();
  const [targets]=useState(()=>[[0,1,2,3],[2,0,1,3],[3,1,2,0],[1,0,3,2],[0,2,3,1]][version("moon")])
  const phases = ["New moon", "First quarter", "Full moon", "Last quarter"];
  const [order] = useState(() => {
    let a = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(Math.random() * i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });
  const [n, set] = useState(0),
    [miss, warn] = useState(false);
  return (
    <>
      <small>{tr("PHASE ")}{tr(n + 1)}{tr(" OF 4　/　")}{tr(phases[targets[n]])}
      </small>
      <div className="tiles">
        {order.map((i) => (
          <button
            key={i}
            disabled={targets.indexOf(i)<n}
            aria-label={tr(phases[i])}
            onClick={() => {
              warn(i !== targets[n]);
              if (i === targets[n]) {
                if (n === 3) win();
                else set(n + 1);
              }
            }}
          >
            <span
              className="lunarDisc"
              style={{
                background: [
                  "#0b1425",
                  "linear-gradient(90deg,#0b1425 50%,#ffefcc 50%)",
                  "#ffefcc",
                  "linear-gradient(90deg,#ffefcc 50%,#0b1425 50%)",
                ][i],
              }}
            />
          </button>
        ))}
      </div>
      <p role="status">
        {tr(miss
          ? "Hint: the right side lights up first."
          : "Choose the disc that matches the phase above.")}
      </p>
    </>
  );
}
function Crystal({ win }: Props) {
  useLanguage();
  const [seq] = useState(() =>
    Array.from({ length: 5 }, () => Math.floor(Math.random() * 4)),
  );
  const [beat, tick] = useState(0),
    [n, set] = useState(0),
    [miss, warn] = useState(false);
  const showing = beat < 10;
  useEffect(() => {
    if (!showing) return;
    const id = setTimeout(() => tick(beat + 1), beat % 2 ? 450 : 250);
    return () => clearTimeout(id);
  }, [beat, showing]);
  function replay() {
    set(0);
    tick(0);
    warn(false);
  }
  return (
    <>
      <small role="status">
        {tr(showing
          ? "WATCH THE CRYSTALS"
          : miss
            ? "TRY AGAIN FROM THE FIRST CRYSTAL"
            : `YOUR TURN　${n} / 5`)}
      </small>
      <div className="tiles">
        {["◆", "▲", "✦", "⬢"].map((glyph, i) => (
          <button
            key={i}
            className="crystal"
            disabled={showing}
            data-lit={
              showing && beat % 2 === 1 && seq[Math.floor(beat / 2)] === i
            }
            onClick={() => {
              if (seq[n] !== i) {
                warn(true);
                set(0);
                return;
              }
              warn(false);
              if (n === 4) win();
              else set(n + 1);
            }}
          >
            {tr(glyph)}
          </button>
        ))}
      </div>
      <button onClick={replay}>{tr("Replay sequence")}</button>
    </>
  );
}
export function Celestial({ id, win }: Props & { id: number }) {
  return id === 12 ? (
    <Solar win={win} />
  ) : id === 13 ? (
    <Lunar win={win} />
  ) : (
    <Crystal win={win} />
  );
}
