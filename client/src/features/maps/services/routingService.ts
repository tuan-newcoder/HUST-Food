export type TravelMode = 'walking' | 'driving';

export interface RouteStep {
  instruction: string;
  roadName: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface MapRouteResult {
  mode: TravelMode;
  coordinates: [number, number][]; // [lat, lng][]
  distanceMeters: number;
  durationSeconds: number;
  steps: RouteStep[];
  isFallback?: boolean;
}

interface OsrmManeuver {
  type?: string;
  modifier?: string;
}

interface OsrmStep {
  name?: string;
  distance: number;
  duration: number;
  maneuver?: OsrmManeuver;
}

interface OsrmResponse {
  code?: string;
  routes?: Array<{
    distance: number;
    duration: number;
    geometry?: {
      coordinates?: [number, number][]; // [lng, lat]
    };
    legs?: Array<{
      steps?: OsrmStep[];
    }>;
  }>;
}

export function computeHaversineMeters(
  from: [number, number],
  to: [number, number]
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(to[0] - from[0]);
  const dLng = toRad(to[1] - from[1]);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from[0])) * Math.cos(toRad(to[0])) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

const MODIFIER_VI: Record<string, string> = {
  left: 'Rẽ trái',
  right: 'Rẽ phải',
  'slight left': 'Chếch sang trái',
  'slight right': 'Chếch sang phải',
  'sharp left': 'Rẽ ngoặt sang trái',
  'sharp right': 'Rẽ ngoặt sang phải',
  uturn: 'Quay đầu',
  straight: 'Đi thẳng',
};

function formatVietnameseStep(step: OsrmStep, destinationName: string): string {
  const type = step.maneuver?.type || 'continue';
  const modifier = step.maneuver?.modifier || '';
  const road = step.name?.trim();
  const roadSuffix = road ? ` vào ${road}` : '';

  if (type === 'depart') {
    return road ? `Xuất phát theo ${road}` : 'Xuất phát từ vị trí hiện tại';
  }
  if (type === 'arrive') {
    return `Đến nơi: ${destinationName}`;
  }
  if (type === 'roundabout' || type === 'rotary') {
    return `Đi vào vòng xuyến${roadSuffix}`;
  }
  const action = MODIFIER_VI[modifier] || 'Đi tiếp';
  return `${action}${roadSuffix}`;
}

export async function fetchMapDirections(
  from: [number, number],
  to: [number, number],
  mode: TravelMode,
  destinationName: string
): Promise<MapRouteResult> {
  const coords = `${from[1]},${from[0]};${to[1]},${to[0]}`;
  const url =
    mode === 'walking'
      ? `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coords}?overview=full&geometries=geojson&steps=true`
      : `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=true`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Routing HTTP ${res.status}`);
    const data = (await res.json()) as OsrmResponse;
    const route = data.routes?.[0];
    const rawCoords = route?.geometry?.coordinates;

    if (!route || !rawCoords || rawCoords.length < 2) {
      throw new Error('Không tìm thấy tuyến đường phù hợp');
    }

    const coordinates: [number, number][] = rawCoords.map(([lng, lat]) => [lat, lng]);
    const rawSteps = route.legs?.[0]?.steps || [];
    const steps: RouteStep[] = rawSteps
      .filter((s, idx) => s.distance >= 5 || idx === 0 || s.maneuver?.type === 'arrive')
      .map((s) => ({
        instruction: formatVietnameseStep(s, destinationName),
        roadName: s.name?.trim() || '',
        distanceMeters: Math.round(s.distance),
        durationSeconds: Math.round(s.duration),
      }));

    return {
      mode,
      coordinates,
      distanceMeters: Math.round(route.distance),
      durationSeconds: Math.round(route.duration),
      steps,
    };
  } catch {
    const straightMeters = Math.max(50, computeHaversineMeters(from, to));
    // Ước lượng đường đi thực tế (~1.25x đường chim bay)
    const estMeters = Math.round(straightMeters * 1.25);
    const speedMetersPerSec = mode === 'walking' ? 1.25 : 6.2;
    return {
      mode,
      coordinates: [from, to],
      distanceMeters: estMeters,
      durationSeconds: Math.max(60, Math.round(estMeters / speedMetersPerSec)),
      steps: [
        {
          instruction: `Di chuyển hướng thẳng tới ${destinationName} (tuyến ước lượng)`,
          roadName: '',
          distanceMeters: estMeters,
          durationSeconds: Math.max(60, Math.round(estMeters / speedMetersPerSec)),
        },
      ],
      isFallback: true,
    };
  } finally {
    clearTimeout(timeout);
  }
}
