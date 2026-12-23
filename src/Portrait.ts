import * as T from "three";
const { cos, sin, exp, abs, pow, PI } = Math;
function grid(
  m: number,
  n: number,
  surface: (angle: number, t: number) => number[],
) {
  const p = [],
    uv = [],
    ix = [],
    g = new T.BufferGeometry();
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= m; i++) {
      const a = (i / m - 0.5) * 2 * PI,
        t = j / n,
        k = j * (m + 1) + i;
      p.push(...surface(a, t));
      uv.push(i / m, t);
      if (i && j) ix.push(k - m - 2, k - m - 1, k, k - m - 2, k, k - 1);
    }
  g.setIndex(ix);
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function curve(t:number,a:number,b:number,c:number,d:number){
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
// Form the entire face on a continuous surface, including nostrils, lips and orbits.
export function head(id: number) {
  const rows = [
    [0, 0.019, 0.036, 0.058],
    [0.036, 0.068, 0.071, 0.044],
    [0.155, 0.109, 0.114, 0.019],
    [0.31, 0.126, 0.136, 0.01],
    [0.415, 0.14, 0.15, 0],
    [0.57, 0.14, 0.16, -0.009],
    [0.74, 0.139, 0.154, -0.011],
    [0.86, 0.119, 0.122, -0.012],
    [0.97, 0.057, 0.063, -0.012],
    [1, 0, 0, -0.012],
  ];
  return grid(id ? 88 : 136, id ? 60 : 90, (a, t) => {
    let j = 1;
    while (rows[j][0] < t) j++;
    const l = rows[j - 1],
      r = rows[j],
      v = (i: number) =>
        curve((t-l[0])/(r[0]-l[0]),rows[Math.max(0,j-2)][i],l[i],r[i],rows[Math.min(j+1,rows.length-1)][i]);
    const jaw = [-.086, .18, .05, .218, -.155, -.12, .09, .16][id];
    const x =
      sin(a) * v(1) * (1 + jaw * (1 - T.MathUtils.smoothstep(t, 0.12, 0.55)));
    const nose = [.72,1.22,.92,.78,.85,1.02,1.05,.82][id];
    const bump = (u: number, y: number, w: number, h: number) =>
      exp(-(((abs(a) - u) / w) ** 2 + ((t - y) / h) ** 2));
    const relief =
      0.019 * bump(0, 0.435, 0.115, 0.139) +
      0.03 * nose * bump(0, 0.363, id===3?.21:.152, 0.055) +
      0.014 * bump(0.131, 0.344, 0.079, 0.034) -
      0.008 * bump(0.399, 0.48, 0.204, 0.062) +
      0.009 * bump(0.37, 0.566, 0.337, 0.044) +
      [0.015, 0.011, 0.014, 0.006, 0.012, 0.008, 0.01, 0.016][id] *
        bump(0.58, 0.381, 0.264, 0.063) +
      0.007 * bump(0, 0.258, 0.28, 0.044) +
      [0.008, 0.013, 0.004, 0.016, 0.005, 0.006, 0.01, 0.006][id] *
        bump(0, 0.129, 0.3, 0.055);
    return [x, t * 0.35, v(3) + cos(a) * v(2) + relief];
  });
}
export function haircut(id: number) {
  const flip = id % 2 ? -1 : 1,
    short = id === 1 || id === 3 || id === 7;
  return grid(112, 36, (a, t) => {
    const front = Math.max(0, cos(a)),
      curl = id === 6 ? 0.016 : 0.0048;
    const sweep = sin(PI * t),
      part = a * flip + 0.69 - 0.78 * t;
    const root =
      1.92 + (id===0?.37*(1-front)+.07:0) + [0,-.17,.07,-.13,0,.1,.08,0][id]*front +
      (id===0?.34*exp(-(((a-.58)/.44)**2))+.044*sin(16*a)*front:0) +
      (id===2?.11*sin(8*a)*front:id===5?.13*sin(3*a)*front:0) -
      0.85 * cos(a) +
      0.11 * sin(4 * a + id) * front +
      0.22 * exp(-(((abs(a) - 1.21) / 0.15) ** 2));
    const angle = root * (1 - t),
      puff = short ? 0.006 : [.037,0,.017,0,.023,.032,.045,0][id];
    const ridges =
      curl *
      (0.52 * sin(part * 24) +
        0.45 * sin(part * 42) +
        0.3 * cos(18 * a + 5 * t)) *
      sweep;
    const volume =
      (id===0?.017:.009) + (id===6?.018*(1+.58*sin(a*21+3*t)*cos(28*t))*sweep:0) +
      puff * front * sweep +
      ridges -
      0.014 * exp(-((part / 0.085) ** 2)) * sweep;
    const x =
      sin(a) * sin(angle) * (0.145 + volume + 0.019 * sweep) +
      flip * puff * 0.77 * t;
    return [
      x,
      0.19 + cos(angle) * (0.175 + volume) + puff * sweep * front * 0.52,
      -0.012 + cos(a) * sin(angle) * (0.164 + volume),
    ];
  });
}
export function pattern(side: number, collar: boolean) {
  const g = new T.BufferGeometry();
  const points = collar
    ? [
        [0.002, 0.511, 0.147],
        [0.061, 0.451, 0.16],
        [0.098, 0.524, 0.131],
        [0.072, 0.553, 0.105],
      ]
    : [
        [0.003, 0.233, 0.152],
        [0.152, 0.455, 0.128],
        [0.101, 0.471, 0.149],
        [0.134, 0.493, 0.13],
        [0.091, 0.535, 0.127],
        [0.048, 0.421, 0.164],
      ];
  const v = points.flatMap(([x, y, z]) => [x * side, y, z]);
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setIndex(
    collar ? [0, 1, 2, 0, 2, 3] : [0, 1, 5, 1, 2, 5, 5, 2, 4, 2, 3, 4],
  );
  g.computeVertexNormals();
  return g;
}
