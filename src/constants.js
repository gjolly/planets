export const G = (4 * Math.PI * Math.PI) / (365.25 * 365.25);

export const EPS2 = 0;

export const DT_DAYS = 0.25;

export const J2000_EPOCH_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

// Speed of light in AU/day: 299792.458 km/s × 86400 s/day ÷ 149597870.7 km/AU.
export const C_AU_PER_DAY = 173.14463267;
export const C2_AU2_PER_DAY2 = C_AU_PER_DAY * C_AU_PER_DAY;
