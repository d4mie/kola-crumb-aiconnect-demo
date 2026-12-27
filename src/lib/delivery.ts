import { DELIVERY_ZONES, type DeliveryZone } from '../data/store.ts';

export function normalizeZoneName(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function findDeliveryZone(value: unknown): { zone: DeliveryZone } | { error: string } {
  if (typeof value !== 'string' || value.trim() === '') {
    return { error: 'zone is required. Use a neighbourhood such as Ikoyi, Victoria Island, or Lekki Phase 1.' };
  }
  const needle = normalizeZoneName(value);
  const zone = DELIVERY_ZONES.find((entry) => {
    const name = normalizeZoneName(entry.name);
    const id = normalizeZoneName(entry.id.replace(/-/g, ' '));
    return name === needle || id === needle || name.includes(needle) || needle.includes(name);
  });
  if (!zone) {
    return {
      error: `${value.trim()} is outside our delivery area. We deliver to Ikoyi, Banana Island, Victoria Island, Oniru, and Lekki Phase 1.`,
    };
  }
  return { zone };
}

export function deliveryQuote(zone: DeliveryZone, subtotalNaira: number): {
  zone: string;
  feeNaira: number;
  free: boolean;
  etaMinutes: string;
} {
  const free = zone.freeOverNaira !== null && subtotalNaira >= zone.freeOverNaira;
  return {
    zone: zone.name,
    feeNaira: free ? 0 : zone.feeNaira,
    free,
    etaMinutes: zone.etaMinutes,
  };
}
