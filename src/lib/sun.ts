// Works out where the sun is over the Lake District, and lights the room to match.
// It uses the visitor's clock as if they were there. It never asks for or sends a location.
const LATITUDE = 54.5;
const LONGITUDE = -3.0;
const RAD = Math.PI / 180;

export interface WallClock { year: number; month: number; day: number; hour: number; minute: number }

/** British Summer Time runs from the last Sunday in March to the last Sunday in October. */
function isSummerTime(c: WallClock) {
  const lastSunday = (month: number) => 31 - new Date(Date.UTC(c.year, month - 1, 31)).getUTCDay();
  const value = c.month * 100 + c.day + c.hour / 24;
  return value >= 300 + lastSunday(3) + 1 / 24 && value < 1000 + lastSunday(10) + 2 / 24;
}

/** Azimuth: compass direction in degrees. Elevation: degrees above the horizon. */
export function sunPosition(c: WallClock) {
  const hourUTC = c.hour + c.minute / 60 - (isSummerTime(c) ? 1 : 0);
  const dayOfYear = (Date.UTC(c.year, c.month - 1, c.day) - Date.UTC(c.year, 0, 0)) / 864e5;
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hourUTC - 12) / 24);
  const equationOfTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const declination = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const hourAngle = ((hourUTC * 60 + equationOfTime + 4 * LONGITUDE) / 4 - 180) * RAD;
  const lat = LATITUDE * RAD;
  const elevation = Math.asin(Math.sin(lat) * Math.sin(declination) + Math.cos(lat) * Math.cos(declination) * Math.cos(hourAngle));
  const azimuth = Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(lat) - Math.tan(declination) * Math.cos(lat)) / RAD + 180;
  return { azimuth: (azimuth + 360) % 360, elevation: elevation / RAD };
}

const between = (low: number, high: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - low) / (high - low)));
  return t * t * (3 - 2 * t);
};

export function lightFor({ azimuth, elevation }: { azimuth: number; elevation: number }) {
  const night = 1 - between(-9, 3, elevation);
  const gold = between(-8, 1, elevation) * (1 - between(4, 15, elevation));
  // The window faces south-west (225 degrees). x and y are positions across and up the glass, from 0 to 1.
  // The tops of the fells are about three quarters of the way up the glass, so the sun sets there.
  const x = 0.5 + (azimuth - 225) / 190;
  const y = 0.78 + (Math.max(0, elevation) / 62) ** 0.7 * 0.18;
  const phase = elevation > 8 ? 'day' : elevation > -5 ? 'golden' : 'night';
  return { night, gold, x, y, phase, visible: elevation > 0 && x > 0 && x < 1 };
}

/** To preview another moment, add for example ?time=20:30&date=2026-06-21 to the address. */
const asked = typeof location === 'undefined' ? '' : location.search; // kept, so a preview lasts while books open and close
export function clock(): WallClock {
  const now = new Date();
  const params = new URLSearchParams(asked);
  const [, y, m, d] = params.get('date')?.match(/^(\d{4})-(\d\d?)-(\d\d?)$/) ?? [];
  const [, h, min] = params.get('time')?.match(/^(\d\d?):(\d\d)$/) ?? [];
  return {
    year: y ? +y : now.getFullYear(), month: m ? +m : now.getMonth() + 1, day: d ? +d : now.getDate(),
    hour: h ? +h : now.getHours(), minute: min ? +min : now.getMinutes(),
  };
}

export function startSunlight() {
  const update = () => {
    const light = lightFor(sunPosition(clock()));
    const style = document.documentElement.style;
    style.setProperty('--night', light.night.toFixed(3));
    style.setProperty('--gold', light.gold.toFixed(3));
    style.setProperty('--sun-x', light.x.toFixed(3));
    style.setProperty('--sun-y', light.y.toFixed(3));
    style.setProperty('--sun-visible', light.visible ? '1' : '0');
    document.documentElement.dataset.phase = light.phase;
  };
  update();
  setInterval(update, 60_000);
}
