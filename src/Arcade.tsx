import {tap,touchMode} from './touch'
import {version} from "./challenges"
import {tr,useLanguage} from "./Language"
import {activities} from './catalog'
export {activities} from './catalog'
import {OceanGame} from "./OceanGames"
import {Wreck,Treasure,Bones} from "./DiveGames"
import { Celestial } from "./Celestial";
import { useEffect, useRef, useState } from "react";
import type { Challenge } from "./challenges";
import { useGame,ownsSkeleton } from "./store";
import "./arcade.css";
export function launch(game: number) {
  const [title, question] = activities[game];
  const state=useGame.getState(),award="ARCADE: "+title
  const repeat=state.unlocked.includes(award)||(game===18&&ownsSkeleton(state))
  const challenge: Challenge = {
    game,
    title,
    question,
    answer: "",
    note: repeat?"Challenge complete. You can play again at any time.":game===15?"Statue equipped. Walk on the seabed without using oxygen.":game===18?"Skeleton equipped. Change outfits in Settings.":game===22?"Alien equipped. You can breathe underwater.":game===16?"Pirate outfit equipped. Change outfits in Settings.":"Challenge complete. You can play again at any time.",
    complete: () => useGame.getState().unlock(award),
  };
  useGame.setState({ dialogue: null, challenge });
}
function shuffle<T>(input: T[]) {
  const a = input.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
type Props = { win: () => void };
const puzzles: Record<number, string[]> = {
  1: ["4", "9", "16", "25", "31", "42"],
  4: ["Tea", "Chips", "Juice", "Pie", "Water", "Soup"],
  5: ["I", "have", "been", "studying", "in", "Bristol."],
  8: ["<html>", "<body>", "<h1>", "Hello", "</h1>", "</body>", "</html>"],
};
function Sequence({ id, win }: Props & { id: number }) {
  useLanguage();
  const [v]=useState(()=>version("order"+id))
  const pool = id===1?puzzles[1].map(n=>String(Number(n)+v*3)):
    id===5?[puzzles[5],...["She is learning English today.","We went to London yesterday.","My class starts at noon.","They have just arrived here."].map(t=>t.split(" "))][v]:
    id===8?puzzles[8].map(x=>x==="Hello"?["Hello","Felipe","Bristol","DAW","ITEC"][v]:x):puzzles[id]
  const [target] = useState(() =>
    id === 4 ? shuffle(pool).slice(0, 4) : pool,
  );
  const [items] = useState(() => {
    let a = shuffle(pool);
    return a.join() === target.join() ? a.reverse() : a;
  });
  const [study, set] = useState(id === 4),
    [n, step] = useState(0),
    [miss, warn] = useState(false);
  if (study)
    return (
      <>
        <pre>{tr(target.join(" → "))}</pre>
        <button className="confirm" onClick={() => set(false)}>{tr("Hide order & serve")}</button>
      </>
    );
  return (
    <>
      <pre>{tr(target.slice(0, n).join(id === 5 ? " " : " → ") || "…")}</pre>
      <div className="tiles">
        {items.map((x) => (
          <button
            key={x}
            disabled={target.slice(0, n).includes(x)}
            onClick={() => {
              if (target[n] !== x) {
                warn(true);
                return;
              }
              warn(false);
              step(n + 1);
              if (n + 1 === target.length) win();
            }}
          >
            {tr(x)}
          </button>
        ))}
      </div>
      {miss && <p role="alert">{tr("Try a different tile.")}</p>}
      {id === 4 && (
        <button
          onClick={() => {
            set(true);
            step(0);
            warn(false);
          }}
        >{tr("Review order")}</button>
      )}
    </>
  );
}
function Switches({ win }: Props) {
  useLanguage();
  const [init]=useState(()=>[10,31^3,31^14^24,31^7^28,31^3^7^14][version("switch")])
  const [bits, set] = useState(init);
  return (
    <>
      <div className="lights">
        {[0, 1, 2, 3, 4].map((i) => (
          <button
            key={i}
            aria-pressed={!!(bits & (1 << i))}
            onClick={() => {
              let next = bits ^ [3, 7, 14, 28, 24][i];
              set(next);
              if (next === 31) win();
            }}
          >
            {bits & (1 << i) ? "●" : "○"}
            <br />
            {tr(i + 1)}
          </button>
        ))}
      </div>
      <button onClick={() => set(init)}>{tr("Reset switches")}</button>
    </>
  );
}
function Filter({ id, win }: Props & { id: number }) {
  useLanguage();
  const base =
    id === 2
      ? ["A    9    1", "B    7    1", "C   10    0", "D    8    1"]
      : [
          "Library: your book is ready at the desk.",
          "IT: reply with your password to keep your account.",
          "Prize desk: send your bank PIN to claim your reward.",
          "Tutor: class starts at 10 tomorrow.",
        ];
  const [variant]=useState(()=>version("filter"+id))
  const [order]=useState(()=>shuffle([0,1,2,3]))
  const rows=[base,...[[8,5,9,10],[11,8,7,5],[4,9,8,12],[9,9,10,5]].map(v=>v.map((n,i)=>"ABCD"[i]+"    "+n+"    "+(i===2?0:1)))]
  const messages=[
   base,
   ["Library: opens at 9.","Reply with your PIN.","Send your bank password.","Class starts at noon."],
   ["The exam is on Friday.","Send your login code.","Confirm your password by email.","Lunch is ready."],
   ["Your book is available.","Share your private key.","Text your card PIN.","Meeting at 4."],
   ["Class is in room 3.","Forward your bank code.","Send a photo of your password.","New notes posted."]
  ]
  const data=order.map(i=>(id===2?rows:messages)[variant][i])
  const correct=order.reduce((mask,j,i)=>mask|((id===2?j!==2&&Number(data[i].trim().split(/\s+/)[1])>=8:j===1||j===2)?1<<i:0),0)
  const [bits, set] = useState(0),
    [miss, warn] = useState(false);
  return (
    <>
      {id === 2 && <small>{tr("TEAM / POINTS / ACTIVE")}</small>}
      {data.map((x, i) => (
        <button
          key={i}
          style={{
            whiteSpace: "pre-wrap",
            fontFamily: id === 2 ? "monospace" : "inherit",
          }}
          aria-pressed={!!(bits & (1 << i))}
          onClick={() => {
            set(bits ^ (1 << i));
            warn(false);
          }}
        >
          {bits & (1 << i) ? "✓ " : "○ "}
          {tr(x)}
        </button>
      ))}
      <button
        className="confirm"
        onClick={() => (bits === correct ? win() : warn(true))}
      >{tr("Submit selection")}</button>
      {miss && (
        <p role="alert">
          {tr(id === 2
            ? "Check both conditions."
            : "Look for requests for secret information.")}
        </p>
      )}
    </>
  );
}
function Match({ win, id }: Props & { id: number }) {
  useLanguage();
  const basic =
    id === 3
      ? [
          ["Databases", "SQL"],
          ["Version control", "Git"],
          ["Web design", "CSS"],
          ["Networks", "TCP/IP"],
        ]
      : [
          ["print(3 * 4)", "12"],
          ["print(9 % 4)", "1"],
          ["print(2 ** 3)", "8"],
          ["print(len('code'))", "4"],
        ];
  const [v]=useState(()=>version("match"+id))
  const tools=[...basic,["Containers","Docker"],["Testing","NUnit"],["Markup","HTML"],["Operating systems","Linux"],["Automation","Python"],["Prototyping","Figma"],["Game development","Unity"],["Data exchange","JSON"],["Desktop UI","Swing"],["Cloud computing","Azure"]]
  const pairs=v===0?basic:id===3?Array.from({length:4},(_,j)=>tools[(3*v+j)%tools.length]):
    [[`print(${v+3} * 5)`,String((v+3)*5)],[`print(${v+10} - 3)`,String(v+7)],[`print(${v+2} % 7)`,String(v+2)],[`print(len('${'x'.repeat(12+v)}'))`,String(12+v)]]
  const [items] = useState(() => shuffle(pairs.map((x) => x[1]))),
    [n, step] = useState(0),
    [miss, warn] = useState(false);
  return (
    <>
      <pre>
        {tr(n + 1)}/4　 {tr(pairs[n][0])}
      </pre>
      <div className="tiles">
        {items.map((x) => (
          <button
            key={x}
            onClick={() => {
              if (x !== pairs[n][1]) return warn(true);
              warn(false);
              if (n === 3) win();
              else step(n + 1);
            }}
          >
            {tr(x)}
          </button>
        ))}
      </div>
      {miss && <p role="alert">{tr("Check that match again.")}</p>}
    </>
  );
}
function Mines({ win }: Props) {
  useLanguage();
  const [flag,flagMode]=useState(false)
  const cells = Array.from({ length: 64 }, (_, i) => i);
  const near = (i: number) =>
    cells.filter(
      (j) =>
        Math.abs((i % 8) - (j % 8)) <= 1 && Math.abs((i >> 3) - (j >> 3)) <= 1,
    );
  const [mines, plant] = useState<number[]>([]),
    [opened, reveal] = useState<number[]>([]),
    [flags, mark] = useState<number[]>([]),
    [lost, end] = useState(false);
  function click(i: number) {
    if (lost || flags.includes(i) || opened.includes(i)) return;
    const m = mines.length
      ? mines
      : shuffle(cells.filter((j) => !near(i).includes(j))).slice(0, 10);
    plant(m);
    if (m.includes(i)) return end(true);
    const seen = new Set(opened),
      stack = [i];
    while (stack.length) {
      let k = stack.pop()!;
      if (seen.has(k) || flags.includes(k)) continue;
      seen.add(k);
      const adj = near(k);
      if (!adj.some((j) => m.includes(j))) stack.push(...adj);
    }
    reveal([...seen]);
    if (seen.size === 54) win();
  }
  return (
    <>
      <small>
        {tr(lost
          ? "Mine hit"
          : `Flags ${flags.length}/10 · Safe ${opened.length}/54`)}
      </small>
      {touchMode()&&<button aria-pressed={flag} onClick={()=>flagMode(!flag)}>{flag?'⚑ ':'○ '}{document.documentElement.lang==='es'?flag?'Marcar':'Abrir':flag?'Flag':'Reveal'}</button>}
      <div className="mines">
        {cells.map((i) => {
          const n = near(i).filter((j) => mines.includes(j)).length;
          return (
            <button
              aria-label={tr("Tile " + (i + 1))}
              key={i}
              disabled={opened.includes(i)}
              onClick={e=>flag?e.currentTarget.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true})):click(i)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (!lost && !opened.includes(i))
                  mark(
                    flags.includes(i)
                      ? flags.filter((j) => j !== i)
                      : flags.length < 10
                        ? [...flags, i]
                        : flags,
                  );
              }}
            >
              {tr(lost && mines.includes(i)
                ? "✸"
                : flags.includes(i)
                  ? "⚑"
                  : opened.includes(i)
                    ? n || ""
                    : " ")}
            </button>
          );
        })}
      </div>
      <button
        onClick={() => {
          plant([]);
          reveal([]);
          mark([]);
          end(false);
        }}
      >{tr("Restart")}</button>
    </>
  );
}
function Action({ id, win }: Props & { id: number }) {
  useLanguage();
  const success = useRef(win);
  success.current = win;
  const ref = useRef<HTMLCanvasElement>(null),
    [status, set] = useState("Start"),
    snake = id === 10;
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext("2d")!,
      keys = new Set<string>();
    let body = [109, 110, 111],
      food = 114,
      dir = -1,
      next = -1,
      paddle = 160,
      x = 160,
      y = 199,
      vx = 110,
      vy = -145,
      lives = 3,
      live = true,
      frame = 0,
      last = performance.now(),
      acc = 0;
    const blocks = new Set(Array.from({ length: 32 }, (_, i) => i));
    const steer = (e: KeyboardEvent) => {
      const d: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -16,
        ArrowDown: 16,
        KeyA: -1,
        KeyD: 1,
        KeyW: -16,
        KeyS: 16,
      };
      const v = d[e.code];
      if (!v) return;
      e.preventDefault();
      keys.add(e.code);
      if (v !== -dir) next = v;
    };
    const release = (e: KeyboardEvent) => keys.delete(e.code);
    const mouse = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      paddle = Math.max(
        32,
        Math.min(288, ((e.clientX - r.left) * 320) / r.width),
      );
    };
    const lose = () => {
      live = false;
      set("Try again");
    };
    function rect(x: number, y: number, w: number, h: number, col: string) {
      g.fillStyle = col;
      g.beginPath();
      g.roundRect(x, y, w, h, 3);
      g.fill();
    }
    function tick(dt: number) {
      if (snake) {
        acc += dt;
        if (acc < 0.165) return;
        acc -= 0.165;
        dir = next;
        const p = body[0] + dir;
        if (
          p < 0 ||
          p >= 192 ||
          Math.abs((p % 16) - (body[0] % 16)) > 1 ||
          body.slice(0, -1).includes(p)
        )
          return lose();
        body.unshift(p);
        if (p !== food) body.pop();
        else {
          if (body.length === 11) {
            live = false;
            return success.current();
          }
          do {
            food = Math.floor(Math.random() * 192);
          } while (body.includes(food));
        }
      } else {
        paddle = Math.max(
          32,
          Math.min(
            288,
            paddle +
              dt *
                285 *
                (Number(keys.has("ArrowRight") || keys.has("KeyD")) -
                  Number(keys.has("ArrowLeft") || keys.has("KeyA"))),
          ),
        );
        const prev = y;
        x += vx * dt;
        y += vy * dt;
        if (x <= 5 || x >= 315) {
          vx = x <= 5 ? Math.abs(vx) : -Math.abs(vx);
          x = Math.max(5, Math.min(315, x));
        }
        if (y < 5) {
          vy = Math.abs(vy);
          y = 5;
        }
        if (prev <= 212 && y >= 212 && Math.abs(x - paddle) <= 36) {
          vy = -165;
          vx = (145 * (x - paddle)) / 36;
          y = 211;
        }
        if (y > 245) {
          if (!--lives) return lose();
          x = paddle;
          y = 194;
          vy = -150;
          vx = 100;
        }
        for (const i of blocks) {
          const a = (i % 8) * 39 + 6,
            b = Math.floor(i / 8) * 16 + 20;
          if (x > a - 5 && x < a + 40 && y > b - 5 && y < b + 17) {
            if (prev <= b - 5 || prev >= b + 17) vy *= -1;
            else vx *= -1;
            blocks.delete(i);
            if (!blocks.size) {
              live = false;
              success.current();
            }
            break;
          }
        }
      }
    }
    const orientation=touchMode()?matchMedia('(orientation: portrait)'):null
    function render(t: number) {
      let dt = Math.min(0.09, (t - last) / 1000);
      last = t;
      if (!status && !orientation?.matches)
        while (dt > 0 && live) {
          const s = Math.min(0.006, dt);
          tick(s);
          dt -= s;
        }
      g.clearRect(0, 0, 320, 240);
      if (snake) {
        for (let i = 0; i < 192; i++)
          rect((i % 16) * 20 + 9, (i >> 4) * 20 + 9, 2, 2, "#244550");
        body.forEach((v, i) =>
          rect(
            (v % 16) * 20 + 1,
            (v >> 4) * 20 + 1,
            18,
            18,
            i ? "#45cfac" : "#c3fff4",
          ),
        );
        rect((food % 16) * 20 + 3, (food >> 4) * 20 + 3, 14, 14, "#ff865d");
      } else {
        for (const i of blocks)
          rect(
            (i % 8) * 39 + 6,
            Math.floor(i / 8) * 16 + 20,
            35,
            12,
            ["#fd876e", "#f4cd76", "#5ce0bc", "#69bcfa"][i >> 3],
          );
        rect(paddle - 32, 217, 64, 7, "#afffe9");
        rect(x - 5, y - 5, 10, 10, "#fff");
      }
      g.fillStyle = "#fff";
      g.font = "11px monospace";
      g.fillText(
        tr(snake
          ? `Fruit ${body.length - 3}/8`
          : `Lives ${lives}    Bricks ${blocks.size}`),
        6,
        12,
      );
      if (live && !status) frame = requestAnimationFrame(render);
    }
    render(last);
    window.addEventListener("keydown", steer, true);
    window.addEventListener("keyup", release, true);
    c.addEventListener("pointermove", mouse);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", steer, true);
      window.removeEventListener("keyup", release, true);
      c.removeEventListener("pointermove", mouse);
    };
  }, [status, snake]);
  return (
    <>
      <canvas onPointerDown={e=>{if(!touchMode())return
        const c=e.currentTarget,x=e.clientX,y=e.clientY
        c.setPointerCapture(e.pointerId)
        if(snake)c.onpointerup=p=>{
          const dx=p.clientX-x,dy=p.clientY-y
          if(Math.hypot(dx,dy)>8)tap(Math.abs(dx)>Math.abs(dy)?dx>0?'ArrowRight':'ArrowLeft':dy>0?'ArrowDown':'ArrowUp')
        }
        else c.dispatchEvent(new PointerEvent('pointermove',{clientX:x}))
      }} className="arcade" width={320} height={240} ref={ref} />
      {status && (
        <button className="confirm" onClick={() => set("")}>
          {tr(status)}
        </button>
      )}
    </>
  );
}
export function Arcade({ id, win }: Props & { id: number }) {
  if(id===17)return <Treasure win={win}/>;if(id===18)return <Bones win={win}/>;
  if(id===15||id>=19)return <OceanGame id={id} win={win}/>;if(id===16)return <Wreck win={win}/>;
  if (id >= 12) return <Celestial id={id} win={win} />;
  if (id === 0) return <Switches win={win} />;
  if (id === 9) return <Mines win={win} />;
  if (id >= 10) return <Action id={id} win={win} />;
  if (id === 2 || id === 7) return <Filter id={id} win={win} />;
  if (id === 3 || id === 6) return <Match id={id} win={win} />;
  return <Sequence id={id} win={win} />;
}
