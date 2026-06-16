// Convert Vietnamese string to lowercase, without diacritics
export function normalizeText(str: string): string {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/^(tp\.?|thanh pho|tinh)\s+/i, '')
    .replace(/\s+(city|tinh|thanh pho)$/i, '')
    .trim()
    .replace(/\s+/g, ' ');
}

// Check fuzzy match between user input and correct province name
export function checkNameMatch(input: string, correctName: string): boolean {
  const normInput = normalizeText(input);
  const normCorrect = normalizeText(correctName);
  
  // Exact match on normalized text
  if (normInput === normCorrect) return true;
  
  // Check if user input matches name in English or common variants
  // For example, "ho chi minh" for "Thành phố Hồ Chí Minh"
  return normCorrect.includes(normInput) && normInput.length >= 3;
}

// Calculate distance between two coordinates in km using Haversine formula
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate compass direction from coordinate 1 (start) to coordinate 2 (destination/target)
export function getDirectionHint(
  startLat: number,
  startLng: number,
  targetLat: number,
  targetLng: number
): { direction: string; angle: number } {
  const dLat = targetLat - startLat;
  const dLng = targetLng - startLng;
  
  // Calculate angle in degrees (0 = North, 90 = East, 180 = South, 270 = West)
  let angle = (Math.atan2(dLng, dLat) * 180) / Math.PI;
  if (angle < 0) {
    angle += 360;
  }
  
  let direction = '';
  if (angle >= 337.5 || angle < 22.5) {
    direction = 'Phía Bắc ⬆️';
  } else if (angle >= 22.5 && angle < 67.5) {
    direction = 'Phía Đông Bắc ↗️';
  } else if (angle >= 67.5 && angle < 112.5) {
    direction = 'Phía Đông ➡️';
  } else if (angle >= 112.5 && angle < 157.5) {
    direction = 'Phía Đông Nam ↘️';
  } else if (angle >= 157.5 && angle < 202.5) {
    direction = 'Phía Nam ⬇️';
  } else if (angle >= 202.5 && angle < 247.5) {
    direction = 'Phía Tây Nam ↙️';
  } else if (angle >= 247.5 && angle < 292.5) {
    direction = 'Phía Tây ⬅️';
  } else {
    direction = 'Phía Tây Bắc ↖️';
  }
  
  return { direction, angle };
}
