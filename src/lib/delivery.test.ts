import { DELIVERY_ZONES } from '../data/store.ts';
import { deliveryQuote, findDeliveryZone } from './delivery.ts';

describe('findDeliveryZone', () => {
  it('finds a neighbourhood by name or id', () => {
    expect(findDeliveryZone('Ikoyi')).toMatchObject({ zone: { id: 'ikoyi' } });
    expect(findDeliveryZone('lekki phase 1')).toMatchObject({ zone: { id: 'lekki-phase-1' } });
  });

  it('refuses a missing zone', () => {
    expect(findDeliveryZone('')).toHaveProperty('error');
    expect(findDeliveryZone(undefined)).toHaveProperty('error');
  });

  it('refuses a neighbourhood outside the delivery area', () => {
    const result = findDeliveryZone('Ajah');
    expect(result).toHaveProperty('error');
    if ('error' in result) {
      expect(result.error).toMatch(/outside our delivery area/);
    }
  });
});

describe('deliveryQuote', () => {
  const ikoyi = DELIVERY_ZONES[0]!;

  it('charges the zone fee below the free-delivery threshold', () => {
    expect(deliveryQuote(ikoyi, 4000)).toMatchObject({ feeNaira: 1500, free: false });
  });

  it('waives the Ikoyi fee at the free-delivery threshold', () => {
    expect(deliveryQuote(ikoyi, 15000)).toMatchObject({ feeNaira: 0, free: true });
  });
});
