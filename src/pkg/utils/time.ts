const units = { seconds: 1, minutes: 60, hours: 3600, days: 86400 };
export const toSeconds = (time: number, unit: keyof typeof units) => time * units[unit];
