import { writeFile } from 'node:fs/promises';

const source =
  'https://raw.githubusercontent.com/longwosion/geojson-map-china/master/china.json';

const response = await fetch(source);
if (!response.ok) {
  throw new Error(`Unable to download China GeoJSON (${response.status})`);
}

const geojson = await response.json();
const width = 720;
const height = 560;
const bounds = { west: 73.4, east: 135.1, north: 53.7, south: 18.0 };
const inset = { left: 40, right: 40, top: 38, bottom: 48 };

function project([longitude, latitude]) {
  const x =
    inset.left +
    ((longitude - bounds.west) / (bounds.east - bounds.west)) *
      (width - inset.left - inset.right);
  const y =
    inset.top +
    ((bounds.north - latitude) / (bounds.north - bounds.south)) *
      (height - inset.top - inset.bottom);
  return [x, y];
}

function distanceToSegment(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  if (dx === 0 && dy === 0) return Math.hypot(point[0] - start[0], point[1] - start[1]);
  const t = Math.max(
    0,
    Math.min(1, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(point[0] - (start[0] + t * dx), point[1] - (start[1] + t * dy));
}

function simplify(points, tolerance = 0.72) {
  if (points.length <= 3) return points;
  let furthestDistance = 0;
  let furthestIndex = 0;
  for (let index = 1; index < points.length - 1; index += 1) {
    const distance = distanceToSegment(points[index], points[0], points.at(-1));
    if (distance > furthestDistance) {
      furthestDistance = distance;
      furthestIndex = index;
    }
  }
  if (furthestDistance <= tolerance) return [points[0], points.at(-1)];
  return [
    ...simplify(points.slice(0, furthestIndex + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(furthestIndex), tolerance),
  ];
}

function ringToPath(ring) {
  const points = simplify(ring.map(project));
  return `${points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('')}Z`;
}

function geometryToPath(geometry) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  return polygons.flatMap((polygon) => polygon.map(ringToPath)).join('');
}

const provinces = geojson.features
  .map(
    (feature) =>
      `<path d="${geometryToPath(feature.geometry)}"><title>${feature.properties.name}</title></path>`,
  )
  .join('');

const clusters = [
  {
    name: 'Qingdao',
    coordinates: [120.3826, 36.0671],
    label: [11, -12],
    anchor: 'start',
  },
  {
    name: 'Shanghai · Suzhou',
    coordinates: [121.4737, 31.2304],
    label: [13, -10],
    anchor: 'start',
  },
  {
    name: 'Hangzhou · Ningbo',
    coordinates: [120.1551, 30.2741],
    label: [14, 17],
    anchor: 'start',
  },
  {
    name: 'Quanzhou · Xiamen',
    coordinates: [118.6757, 24.8741],
    label: [13, -9],
    anchor: 'start',
  },
  {
    name: 'Guangzhou · Foshan',
    coordinates: [113.2644, 23.1291],
    label: [-13, -12],
    anchor: 'end',
  },
  {
    name: 'Shenzhen · Dongguan',
    coordinates: [114.0579, 22.5431],
    label: [-13, 18],
    anchor: 'end',
  },
];

const markers = clusters
  .map(({ name, coordinates, label, anchor }, index) => {
    const [x, y] = project(coordinates);
    const [labelX, labelY] = [x + label[0], y + label[1]];
    return `<g class="cluster-marker" style="--delay:${index * 0.18}s">
      <title>${name} manufacturing cluster</title>
      <circle class="cluster-pulse" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10"/>
      <circle class="cluster-core" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.8"/>
      <line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(
        labelX + (anchor === 'end' ? 4 : -4)
      ).toFixed(1)}" y2="${labelY.toFixed(1)}"/>
      <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}">${name}</text>
    </g>`;
  })
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="map-title map-description">
  <title id="map-title">China manufacturing clusters</title>
  <desc id="map-description">A map of China highlighting Qingdao, Shanghai and Suzhou, Hangzhou and Ningbo, Quanzhou and Xiamen, Guangzhou and Foshan, and Shenzhen and Dongguan.</desc>
  <style>
    .map-background{fill:#d8dfd8}
    .province-map{fill:#e8ece6;stroke:#6e8a80;stroke-width:.7;stroke-linejoin:round;vector-effect:non-scaling-stroke}
    .province-map path:hover{fill:#f2efe6}
    .cluster-marker line{stroke:#bd7654;stroke-width:1;vector-effect:non-scaling-stroke}
    .cluster-marker text{fill:#173a34;font:600 13px "DM Sans",Arial,sans-serif;letter-spacing:.01em;paint-order:stroke;stroke:#d8dfd8;stroke-width:4px;stroke-linejoin:round}
    .cluster-core{fill:#bd7654;stroke:#fff;stroke-width:1.4;vector-effect:non-scaling-stroke}
    .cluster-pulse{fill:#bd7654;opacity:.2;transform-box:fill-box;transform-origin:center;animation:pulse 2.5s ease-out infinite;animation-delay:var(--delay)}
    @keyframes pulse{0%,15%{transform:scale(.45);opacity:.34}70%,100%{transform:scale(1.45);opacity:0}}
    @media (prefers-reduced-motion:reduce){.cluster-pulse{animation:none}}
  </style>
  <rect class="map-background" width="${width}" height="${height}"/>
  <g class="province-map">${provinces}</g>
  <g class="cluster-layer">${markers}</g>
</svg>
`;

await writeFile('assets/china-manufacturing-map.svg', svg);
