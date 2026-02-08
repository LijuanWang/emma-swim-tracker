/** Parse a swim time string (e.g., "1:05.34" or "32.45") to total seconds as float */
export function parseTime(timeStr) {
  if (!timeStr) return Infinity;
  const str = timeStr.trim();
  const parts = str.split(':');
  if (parts.length === 2) {
    const mins = parseInt(parts[0], 10);
    const secs = parseFloat(parts[1]);
    return mins * 60 + secs;
  }
  return parseFloat(str);
}

/** Format seconds to display string "m:ss.ff" or "ss.ff" */
export function formatTime(seconds) {
  if (!seconds || seconds === Infinity) return '--';
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(2);
  if (mins > 0) {
    return `${mins}:${secs.padStart(5, '0')}`;
  }
  return secs;
}

/** Check qualification: returns highest standard achieved */
export function getQualification(timeStr, standards) {
  if (!standards) return null;
  const time = parseTime(timeStr);
  const levels = ['Sectionals', '4A', '3A'];
  for (const level of levels) {
    if (standards[level] && time <= parseTime(standards[level])) {
      return level;
    }
  }
  return null;
}

/** Get all qualifications met */
export function getAllQualifications(timeStr, standards) {
  if (!standards) return [];
  const time = parseTime(timeStr);
  const result = [];
  for (const level of ['3A', '4A', 'Sectionals']) {
    if (standards[level] && time <= parseTime(standards[level])) {
      result.push(level);
    }
  }
  return result;
}
