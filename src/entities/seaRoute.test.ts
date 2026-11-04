import { describe, expect, it } from 'vitest';
import { filterRoutes, nextRouteId } from './seaRoute';
import { seaRoutes } from '../mocks/seaRoutes';

describe('Фильтрация морских маршрутов', () => {
  it('включает обе границы диапазона', () => {
    expect(filterRoutes(seaRoutes, { min: 1329, max: 4315 }).map(route => route.id)).toEqual([2, 4]);
  });
  it('возвращает пустой результат для диапазона без маршрутов', () => {
    expect(filterRoutes(seaRoutes, { min: 0, max: 1000 })).toEqual([]);
  });
  it('сбрасывает фильтр до полной коллекции', () => {
    expect(filterRoutes(seaRoutes, { min: 0, max: 16000 })).toHaveLength(7);
  });
});
describe('Навигация ленты', () => {
  it('переходит к следующей записи и замыкает ленту', () => {
    expect(nextRouteId(seaRoutes, 1)).toBe(2);
    expect(nextRouteId(seaRoutes, 7)).toBe(1);
  });
  it('обрабатывает неизвестный идентификатор и пустую коллекцию', () => {
    expect(nextRouteId(seaRoutes, 999)).toBe(1);
    expect(nextRouteId([], 1)).toBeUndefined();
  });
});
