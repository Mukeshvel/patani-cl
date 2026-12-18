const DEG_TO_RAD = Math.PI / 180;
const GRID_STEP = 27.5;
const HATCH_BAND = { angle: -38, pitch: 4.4, fine: 1.5, bold: 2.9 };

export const round2 = (n) => Math.round(n * 100) / 100;

export function pointsToPath(points, closed = true) {
  return `M${points.map(([x, y]) => `${round2(x)} ${round2(y)}`).join('L')}${closed ? 'Z' : ''}`;
}

function arcCorner(cx, cy, radius, startDeg, endDeg, segments) {
  if (!radius) return [[cx, cy]];
  const pts = [];
  for (let i = 0; i <= segments; i += 1) {
    const rad = (startDeg + ((endDeg - startDeg) * i) / segments) * DEG_TO_RAD;
    pts.push([cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)]);
  }
  return pts;
}

function roundedRectCorners({ x, y, w, d, r = 0 }) {
  const x0 = x;
  const x1 = x + w;
  const y0 = y;
  const y1 = y + d;
  const bl = (a, b) => arcCorner(x0 + r, y1 - r, r, a, b, 5);
  const br = (a, b) => arcCorner(x1 - r, y1 - r, r, a, b, 5);
  const tr = (a, b) => arcCorner(x1 - r, y0 + r, r, a, b, 5);
  const tl = (a, b) => arcCorner(x0 + r, y0 + r, r, a, b, 10);

  return {
    left: [...bl(135, 90), ...br(90, 45)],
    right: [...br(45, 0), ...tr(0, -45)],
    back: [...tr(-45, -90), ...tl(-90, -180), ...bl(180, 135)],
  };
}

/**
 * Creates a 25° isometric projection helper.
 */
export function createIso({ angle = 25, origin = [0, 0] } = {}) {
  const cx = Math.cos(angle * DEG_TO_RAD);
  const sy = Math.sin(angle * DEG_TO_RAD);

  const project = (x, y, z = 0) => [
    origin[0] + (x - y) * cx,
    origin[1] + (x + y) * sy - z,
  ];

  const lift = (pts, z) => pts.map(([x, y]) => project(x, y, z));

  function plate({ x, y, z = 0, w, d, r = 0 }) {
    const corners = roundedRectCorners({ x, y, w, d, r });
    const points = lift([...corners.left, ...corners.right, ...corners.back], z);
    return { points, d: pointsToPath(points) };
  }

  function prism({ x, y, z = 0, w, d, h, r = 0 }) {
    const corners = roundedRectCorners({ x, y, w, d, r });
    const topZ = z + h;
    const topLeft = lift(corners.left, topZ);
    const botLeft = lift(corners.left, z);
    const topRight = lift(corners.right, topZ);
    const botRight = lift(corners.right, z);
    const topBack = lift(corners.back, topZ);

    const topPts = [...topLeft, ...topRight, ...topBack];
    const leftFace = [...topLeft, ...botLeft.slice().reverse()];
    const rightFace = [...topRight, ...botRight.slice().reverse()];
    const lastR = topRight.length - 1;

    return {
      top: { points: topPts, d: pointsToPath(topPts) },
      left: { points: leftFace, d: pointsToPath(leftFace) },
      right: { points: rightFace, d: pointsToPath(rightFace) },
      base: pointsToPath([...botLeft, ...botRight], false),
      crown: pointsToPath([...topBack, ...topLeft], false),
      rim: pointsToPath(topRight, false),
      edges: {
        left: pointsToPath([topLeft[0], botLeft[0]], false),
        front: pointsToPath([topRight[0], botRight[0]], false),
        right: pointsToPath([topRight[lastR], botRight[lastR]], false),
      },
      center: {
        top: project(x + w / 2, y + d / 2, topZ),
        left: project(x + w / 2, y + d, z + h / 2),
        right: project(x + w, y + d / 2, z + h / 2),
      },
    };
  }

  return {
    cx,
    sy,
    project,
    lift,
    plate,
    prism,
    onFace: {
      left: ([px, py]) => `matrix(${round2(cx)} ${round2(sy)} 0 1 ${round2(px)} ${round2(py)})`,
      right: ([px, py]) => `matrix(${round2(cx)} ${round2(-sy)} 0 1 ${round2(px)} ${round2(py)})`,
      top: ([px, py]) => `matrix(${round2(cx)} ${round2(-sy)} ${round2(cx)} ${round2(sy)} ${round2(px)} ${round2(py)})`,
    },
  };
}

export const defaultIso = createIso({ angle: 25, origin: [0, 0] });

export const SCENE_DEFS = `
  <filter id="sc-soft" x="-20%" y="-30%" width="140%" height="160%">
    <feGaussianBlur stdDeviation="2.400"/>
  </filter>
  <pattern id="sc-hatch-dense" width="4.300" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
    <rect class="p-coral" width="2.950" height="8"/>
  </pattern>
  <pattern id="sc-hatch-wide" width="6.400" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
    <rect class="p-coral" width="3" height="8"/>
  </pattern>
  <pattern id="sc-hatch-band" width="${HATCH_BAND.pitch}" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(${HATCH_BAND.angle})">
    <rect class="p-coral" x="${(HATCH_BAND.pitch - HATCH_BAND.fine) / 2}" width="${HATCH_BAND.fine}" height="8"/>
  </pattern>
  <pattern id="sc-hatch-band-bold" width="${HATCH_BAND.pitch}" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(${HATCH_BAND.angle})">
    <rect class="p-coral" x="${(HATCH_BAND.pitch - HATCH_BAND.bold) / 2}" width="${HATCH_BAND.bold}" height="8"/>
  </pattern>`;

export function stageGridMarkup(isoProj, viewBoxStr, floorZ) {
  const pw = 2 * GRID_STEP * isoProj.cx;
  const ph = 2 * GRID_STEP * isoProj.sy;
  const [ox, oy] = isoProj.project(0, 0, floorZ);
  const r3 = (n) => Math.round(n * 1000) / 1000;

  return `
  <svg class="stage-grid" viewBox="${viewBoxStr}" aria-hidden="true">
    <defs>
      <pattern id="sc-floor" x="${r3(ox)}" y="${r3(oy - ph / 2)}" width="${r3(pw)}" height="${r3(ph)}" patternUnits="userSpaceOnUse">
        <path d="M0 ${r3(ph / 2)}L${r3(pw / 2)} 0L${r3(pw)} ${r3(ph / 2)}L${r3(pw / 2)} ${r3(ph)}Z"/>
      </pattern>
    </defs>
    <rect x="-3000" y="-2200" width="6700" height="4900" fill="url(#sc-floor)"/>
  </svg>`;
}
