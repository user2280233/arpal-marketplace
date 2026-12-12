export const ARPAL_MODELS = [
  { key: 'LIGHT', title: 'ARPAL Light гілкоруб', driveType: 'Бензиновий', maxDiameterMm: 60, maxDiameterHardMm: 50, capacityM3h: 2, powerHp: 7, weightKg: 115, description: 'Компактний гілкоруб для приватних садиб.' },
  { key: 'CLASSIC', title: 'ARPAL Classic гілкоруб', driveType: 'Бензиновий / ВВП трактора', maxDiameterMm: 80, maxDiameterHardMm: 60, capacityM3h: 4, powerHp: 14, weightKg: 190, description: 'Універсальний гілкоруб для фермерських господарств.' },
  { key: 'PRO', title: 'ARPAL PRO гілкоруб', driveType: 'ВВП трактора / Бензиновий', maxDiameterMm: 120, maxDiameterHardMm: 100, capacityM3h: 8, powerHp: 30, weightKg: 500, description: 'Продуктивний гілкоруб для комерційного використання.' },
  { key: 'MAX', title: 'ARPAL MAX гілкоруб', driveType: 'ВВП трактора / Причіп', maxDiameterMm: 155, maxDiameterHardMm: 140, capacityM3h: 13, powerHp: 55, weightKg: 1150, description: 'Флагманський подрібнювач для великих обсягів.' },
  { key: 'CHIP_LIGHT', title: 'Щепоріз ARPAL Light', driveType: 'Бензиновий', maxDiameterMm: 60, maxDiameterHardMm: 50, capacityM3h: 2, powerHp: 7, weightKg: 120, description: 'Компактний щепоріз для саду.' },
  { key: 'CHIP_PRO', title: 'Щепоріз ARPAL PRO', driveType: 'ВВП трактора / Бензиновий', maxDiameterMm: 120, maxDiameterHardMm: 100, capacityM3h: 9, powerHp: 32, weightKg: 550, description: 'Щепоріз із ситом 15/20 мм та транспортером.' },
  { key: 'CHIP_MAX', title: 'Щепоріз ARPAL MAX', driveType: 'ВВП трактора / Причіп', maxDiameterMm: 150, maxDiameterHardMm: 140, capacityM3h: 12, powerHp: 55, weightKg: 1200, description: 'Промисловий щепоріз для великих обсягів.' },
];

export const CITY_COORDS: Record<string, { lat: number; lng: number; region: string }> = {
  'київ': { lat: 50.4501, lng: 30.5234, region: 'Київська' },
  'вінниця': { lat: 49.2331, lng: 28.4682, region: 'Вінницька' },
  'жмеринка': { lat: 49.0372, lng: 28.1121, region: 'Вінницька' },
  'козятин': { lat: 49.7139, lng: 28.8418, region: 'Вінницька' },
  'бар': { lat: 49.0774, lng: 27.6782, region: 'Вінницька' },
  'могилів-подільський': { lat: 48.4451, lng: 27.7972, region: 'Вінницька' },
  'гайсин': { lat: 48.8091, lng: 29.3905, region: 'Вінницька' },
  'львів': { lat: 49.8397, lng: 24.0297, region: 'Львівська' },
  'ужгород': { lat: 48.6208, lng: 22.2879, region: 'Закарпатська' },
  'івано-франківськ': { lat: 48.9226, lng: 24.7111, region: 'Івано-Франківська' },
  'тернопіль': { lat: 49.5535, lng: 25.5948, region: 'Тернопільська' },
  'хмельницький': { lat: 49.4229, lng: 26.9871, region: 'Хмельницька' },
  'одеса': { lat: 46.4825, lng: 30.7233, region: 'Одеська' },
  'біла церква': { lat: 49.7950, lng: 30.1310, region: 'Київська' },
  'черкаси': { lat: 49.4444, lng: 32.0598, region: 'Черкаська' },
  'полтава': { lat: 49.5883, lng: 34.5514, region: 'Полтавська' },
  'харків': { lat: 49.9935, lng: 36.2304, region: 'Харківська' },
  'дніпро': { lat: 48.4647, lng: 35.0462, region: 'Дніпропетровська' },
  'запоріжжя': { lat: 47.8388, lng: 35.1396, region: 'Запорізька' },
  'миколаїв': { lat: 46.9750, lng: 31.9946, region: 'Миколаївська' },
};

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function lookupCity(name: string) {
  const key = name.trim().toLowerCase();
  return CITY_COORDS[key] || null;
}