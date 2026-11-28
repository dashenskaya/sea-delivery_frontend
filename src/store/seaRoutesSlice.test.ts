import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';
import seaRoutes, { fetchSeaRoutes, setDistanceFilter, applyDistanceFilter } from './seaRoutesSlice';
import auth, { authSucceeded, loggedOut } from './authSlice';
import { seaRoutesApi } from '../api';

const makeStore = () => configureStore({ reducer: { auth, seaRoutes } });
const unavailable = new axios.AxiosError('offline', 'ERR_NETWORK');
beforeEach(() => vi.restoreAllMocks());
describe('Морские маршруты и состояние пользователя', () => {
  it('передаёт диапазон на сервер и фильтрует mock для гостя при сетевой ошибке', async () => {
    const request = vi.spyOn(seaRoutesApi.seaRoutes, 'getSeaRoutes').mockRejectedValue(unavailable);
    const store = makeStore();
    store.dispatch(setDistanceFilter({ min: 4000, max: 5000 }));
    store.dispatch(applyDistanceFilter());
    await store.dispatch(fetchSeaRoutes());
    expect(request.mock.calls[0][0]).toEqual({ min_distance_nautical_miles: 4000, max_distance_nautical_miles: 5000 });
    expect(store.getState().seaRoutes.routes.map(route => route.id)).toEqual([2, 5, 7]);
    expect(store.getState().seaRoutes.source).toBe('mock');
  });
  it('не подменяет ошибку API mock-данными для пользователя', async () => {
    vi.spyOn(seaRoutesApi.seaRoutes, 'getSeaRoutes').mockRejectedValue(unavailable);
    const store = makeStore();
    store.dispatch(authSucceeded({ id: 1, login: 'captain' }));
    const result = await store.dispatch(fetchSeaRoutes());
    expect(result.meta.requestStatus).toBe('rejected');
    expect(store.getState().seaRoutes.routes).toEqual([]);
    expect(store.getState().seaRoutes.source).toBeNull();
  });
  it('не скрывает 400 и 401 за mock-коллекцией даже для гостя', async () => {
    for (const status of [400, 401]) {
      vi.spyOn(seaRoutesApi.seaRoutes, 'getSeaRoutes').mockRejectedValue(new axios.AxiosError('error', undefined, undefined, undefined, { status } as never));
      const store = makeStore();
      const result = await store.dispatch(fetchSeaRoutes());
      expect(result.meta.requestStatus).toBe('rejected');
      expect(store.getState().seaRoutes.routes).toEqual([]);
    }
  });
  it('при выходе сбрасывает фильтр и игнорирует ответ старого запроса', async () => {
    let finish!: (value: never) => void;
    vi.spyOn(seaRoutesApi.seaRoutes, 'getSeaRoutes').mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const store = makeStore();
    store.dispatch(authSucceeded({ id: 1, login: 'captain' }));
    store.dispatch(setDistanceFilter({ min: 4000, max: 5000 }));
    store.dispatch(applyDistanceFilter());
    const request = store.dispatch(fetchSeaRoutes());
    store.dispatch(loggedOut());
    finish({ data: [{ id: 1, name: 'Старый ответ', is_creator: 1 }] } as never);
    await request;
    expect(store.getState().seaRoutes.filter).toEqual({ min: 0, max: 16000 });
    expect(store.getState().seaRoutes.routes).toEqual([]);
    expect(store.getState().auth.user).toBeNull();
  });
});
