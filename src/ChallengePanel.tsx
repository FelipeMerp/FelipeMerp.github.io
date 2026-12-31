import {touchMode} from './touch'
import {Kind} from './Journey'
import {version} from "./challenges"
import {tr,useLanguage} from "./Language"
import { Arcade } from "./Arcade";
import { useEffect, useRef, useState } from "react";
import { useGame } from "./store";
import { wiring, type Challenge } from "./challenges";
import "./challenge.css";
const pins = ["◆", "●", "▲", "✚"],
  colors = ["#ff826e", "#61d8ff", "#ffda65", "#a1ef85"];
function Wires({ win }: { win: () => void }) {
  useLanguage();
  const [order] = useState(() => {
    return [[2,0,3,1],[1,3,0,2],[3,2,1,0],[1,0,3,2],[2,3,1,0]][version("cables")]
  });
  const [linked, set] = useState<number[]>([]),
    [error, warn] = useState(""),
    [drag, move] = useState<{
      i: number;
      x: number;
      y: number;
      id: number;
    } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  function point(e: React.PointerEvent, i: number) {
    const r = board.current!.getBoundingClientRect();
    move({
      i,
      x: ((e.clientX - r.left) * 400) / r.width,
      y: ((e.clientY - r.top) * 240) / r.height,
      id: e.pointerId,
    });
  }
  function connect(i: number, j: number) {
    move(null);
    if (i !== j) return warn("Try the socket with the same symbol.");
    const next = [...linked, i];
    set(next);
    warn("");
    if (next.length === 4) win();
  }
  const [keyboard, pick] = useState(-1);
  return (
    <>
      <div
        className="wiring"
        ref={board}
        onPointerDown={(e) => {
          const plug = (e.target as Element)
            .closest("[data-plug]")
            ?.getAttribute("data-plug");
          if (plug == null || drag || e.button !== 0) return;
          const i = Number(plug);
          if (linked.includes(i)) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          warn("");
          pick(-1);
          point(e, i);
        }}
        onPointerMove={(e) => {
          if (drag?.id === e.pointerId) point(e, drag.i);
        }}
        onPointerCancel={() => move(null)}
        onPointerUp={(e) => {
          if (drag?.id !== e.pointerId) return;
          const socket = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest("button")?.dataset.socket;
          connect(drag.i, Number(socket));
        }}
      >
        <svg viewBox="0 0 400 240" preserveAspectRatio="none">
          {pins.map((_, i) => {
            const y = 30 + 60 * i,
              active = drag?.i === i;
            const x = active ? drag.x : linked.includes(i) ? 370 : 76,
              b = active
                ? drag.y
                : linked.includes(i)
                  ? order.indexOf(i) * 60 + 30
                  : y;
            return (
              <g key={i}>
                <path
                  d={`M30 ${y} C${x * 0.54} ${y},${x * 0.61} ${b + 14},${x} ${b}`}
                  fill="none"
                  stroke={colors[i]}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx={x} cy={b} r="6" fill={colors[i]} />
                {!drag && !linked.includes(i) && (
                  <circle
                    cx={x}
                    cy={b}
                    r="14"
                    data-plug={i}
                    style={{ pointerEvents: "all", cursor: "grab" }}
                    fill="transparent"
                  />
                )}
              </g>
            );
          })}
        </svg>
        {[[0, 1, 2, 3], order].map((side, k) => (
          <div key={k}>
            {side.map((i) => (
              <button
                type="button"
                key={i}
                data-socket={k ? i : undefined}
                data-plug={!k ? i : undefined}
                aria-label={tr((k ? "Socket " : "Plug ") + pins[i])}
                disabled={linked.includes(i)}
                aria-pressed={!k && (drag?.i === i || keyboard === i)}
                style={{ color: colors[i] }}
                onClick={(e) => {
                  if (e.detail !== 0) return;
                  if (!k) pick(i);
                  else if (keyboard >= 0) {
                    connect(keyboard, i);
                    pick(-1);
                  }
                }}
              >
                {tr(pins[i])}
              </button>
            ))}
          </div>
        ))}
      </div>
      <small role="status">
        {tr(linked.length)}{tr("/4 connected · ")}{tr(error || "Match colour and symbol")}
      </small>
    </>
  );
}
function Panel({ task }: { task: Challenge }) {
  useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const [done, finish] = useState(false),
    [error, warn] = useState(false),
    [value, type] = useState("");
  const close = () => useGame.setState({ challenge: null });
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    if(!touchMode())dialog.querySelector<HTMLInputElement>("input")?.focus({preventScroll:true});
    return () => dialog.close();
  }, []);
  function win() {
    if (done) return;
    task.complete();
    finish(true);
  }
  function check(s: string) {
    const a = s.trim();
    if (
      task.title.endsWith("C#")
        ? a === task.answer
        : a.toLowerCase() === task.answer.toLowerCase()
    )
      win();
    else warn(true);
  }
  return (
    <dialog
      className="task"
      ref={ref}
      aria-labelledby="tasktitle"
      onClick={e=>{
        if(e.target!==e.currentTarget)return
        const r=e.currentTarget.getBoundingClientRect()
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
      }}
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        <small>{tr("Felipe's Archipelago　 /　 ")}{tr(done ? "COMPLETE" : "CHALLENGE")}</small>
        <button autoFocus={touchMode()} aria-label={tr("Close")} onClick={close}>
          ×
        </button>
      </header>
      <h2 id="tasktitle">{tr(task.title)}</h2>
      {done ? (
        <>
          <p role="status">{tr(task.note)}</p>
          <button autoFocus className="confirm" onClick={close}>{tr("Continue →")}</button>
        </>
      ) : (
        <>
          <p>{document.documentElement.classList.contains('touch-play')&&[9,10,11].includes(task.game??-1)?
 (document.documentElement.lang==='es'?['Alterna entre abrir y marcar. Evita las 10 minas.','Desliza sobre el tablero para girar.','Arrastra sobre el tablero para mover la pala.']:['Switch between reveal and flag. Avoid 10 mines.','Swipe on the board to turn.','Drag on the board to move the paddle.'])[task.game!-9]:tr(task.question)}</p>
          {task.game !== undefined ? (
            <Arcade id={task.game} win={win} />
          ) : task.title === wiring.title ? (
            <Wires win={win} />
          ) : task.options ? (
            <div className="choices">
              {task.options.map((o, i) => (
                <button key={o} onClick={() => check(o)}>
                  <b>{tr("ABCD"[i])}</b>
                  {tr(o)}
                </button>
              ))}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                check(value);
              }}
            >
              <pre>{tr(task.code)}</pre>
              <input
                autoFocus={!touchMode()}
                aria-label={tr("Answer")}
                autoComplete="off" autoCapitalize="none" autoCorrect="off" enterKeyHint="done"
                spellCheck={false}
                value={value}
                onChange={(e) => {
                  type(e.target.value);
                  warn(false);
                }}
                placeholder={tr("Missing word")}
                required
              />
              <button className="confirm">{tr("Check answer →")}</button>
            </form>
          )}
          {error && <Feedback task={task}/>}
        </>
      )}
    </dialog>
  );
}
function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    const start = performance.now(),
      reduced = false;
    let frame = 0;
    function draw(now: number) {
      if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
      }
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const t = (now - start) / 1000;
      if (t > 5) return;
      for (let j = 0; j < (reduced?8:30); j++) {
        const dt = reduced ? 0.52 : t - j * 0.125;
        if (dt < 0 || dt > 1.3) continue;
        ctx.strokeStyle = ["#ffcf68", "#78ffdf", "#ff90c5", "#81caff"][j % 4];
        ctx.globalAlpha =
          (1 - dt / 1.3) * (reduced ? Math.max(0, 1 - t / 3) : 1);
        ctx.lineWidth = 2.6;ctx.globalCompositeOperation="lighter";ctx.shadowColor=String(ctx.strokeStyle);ctx.shadowBlur=reduced?0:6;
        ctx.beginPath();
        for (let i = 0; i < 104; i++) {
          const a = i * 2.4,
            r = Math.min(innerWidth,innerHeight)*(.14+.36*(i%9)/8);
          for (const u of [dt * 0.87, dt]) {
            const x =
                innerWidth * (0.13 + ((j * 0.47) % 0.74)) + Math.cos(a) * r * u,
              y =
                innerHeight * (0.08 + (j % 6) * 0.118) +
                Math.sin(a) * r * u +
                102 * u * u;
            if (u === dt) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
        }
        ctx.stroke();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <canvas
      ref={ref}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 99999,
      }}
    />
  );
}
export function Challenges() {
  useLanguage();
  const task = useGame((s) => s.challenge),
    prompt = useGame((s) => s.prompt),
    underwater=useGame(s=>s.playerPosition[1]<-1.6),
    raised = useGame((s) => !!s.dialogue || !!s.achievement),
    hidden = useGame(
      (s) => s.pause || s.settings || s.ending || s.cinematic || s.quickCv || s.mapOpen || s.skillsOpen,
    ),
    burst = useGame((s) => s.burst);
  return (
    <>
      {task ? (
        <Panel task={task} />
      ) : (
        !hidden &&
        prompt && (
          <div
            className={
              "actionprompt" +
              (raised && !underwater ? " raised" : "")
            }
          >
            <Kind name={prompt} wet={underwater}/>
            {!prompt.startsWith("LOCKED") &&
              !prompt.startsWith("WALK THROUGH") && <kbd>{tr("E")}</kbd>}
            {tr(underwater ? prompt.includes("MUSTANG")?prompt.replace("MUSTANG","BOATMOBILE"):"INTERACT" : prompt)}
          </div>
        )
      )}
      {burst > 0 && !hidden && <Fireworks key={burst} />}
    </>
  );
}

const experience:Record<string,[string,string]>={
 CTI:['En mis prácticas presenciales en Córdoba programé en Visual Basic con .NET y Visual Studio 2019.','My on-site internship in Córdoba involved Visual Basic, .NET and Visual Studio 2019.'],
 'SPAI innova':['Trabajé en remoto para Écija con Java EE y EKON KARAT en aplicaciones empresariales.','I worked remotely for the Écija office on enterprise applications using Java EE and EKON KARAT.'],
 innovAhead:['Desde el equipo de Madrid trabajé en remoto con microservicios, Order Bot y scripts de Python para MySQL y Excel.','I worked remotely with the Madrid team on microservices, Order Bot and Python scripts for MySQL and Excel.'],
 Altia:['En remoto para Valladolid desarrollé aplicaciones con Xamarin, .NET MAUI y XAML. Usaba SourceTree para Git.','I worked remotely for Valladolid on apps using Xamarin, .NET MAUI and XAML. I used SourceTree for Git.'],
 Balidea:['Trabajé en remoto para Santiago de Compostela con .NET, pruebas con NUnit y xUnit y control de versiones con Subversion.','I worked remotely for Santiago de Compostela with .NET, NUnit and xUnit tests, and Subversion version control.']
}
function Feedback({task}:{task:Challenge}){
 const es=useLanguage()==='es'
 const detail=experience[task.title]?.[es?0:1]
 return <p role="alert">{tr('Not quite. Try again.')}{detail&&<><br/>{detail}</>}</p>
}
