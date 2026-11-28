import { createAsyncThunk, createSlice, isAnyOf, type PayloadAction } from '@reduxjs/toolkit';
import { seaRoutesApi, apiError, backendUnavailable } from '../api';
import { fromApi } from '../api/seaRouteAdapter';
import { seaRoutes as mocks } from '../mocks/seaRoutes';
import { filterRoutes, nextRouteId, MAX_DISTANCE, type SeaRoute, type DistanceFilter } from '../entities/seaRoute';
import { authSucceeded, loggedOut } from './authSlice';
import type { RootState } from '.';
import { mockOnly } from '../deployment';

export interface SeaRoutesState {
  filter: DistanceFilter;
  appliedFilter: DistanceFilter;
  routes: SeaRoute[];
  feed: SeaRoute | null;
  draft: SeaRoute | null;
  source: 'api' | 'mock' | null;
  loading: boolean;
  error: string | null;
  requests: Record<string, boolean>;
  latest: Record<string, string>;
}
const initialState: SeaRoutesState = {
  filter: { min: 0, max: MAX_DISTANCE }, appliedFilter: { min: 0, max: MAX_DISTANCE },
  routes: [], feed: null, draft: null, source: null, loading: false, error: null,
  requests: {}, latest: {},
};
const thunk = createAsyncThunk.withTypes<{ state: RootState; rejectValue: string }>();

export const fetchSeaRoutes = thunk('seaRoutes/fetchSeaRoutes', async (_, { getState, rejectWithValue, signal }) => {
  const state = getState();
  const { min, max } = state.seaRoutes.appliedFilter;
  if (mockOnly) return { routes: filterRoutes(mocks, { min, max }), source: 'mock' as const };
  try {
    const response = await seaRoutesApi.seaRoutes.getSeaRoutes({
      min_distance_nautical_miles: min, max_distance_nautical_miles: max,
    }, { signal });
    return { routes: response.data.map(fromApi), source: 'api' as const };
  } catch (error) {
    if (!signal.aborted && !state.auth.user && backendUnavailable(error)) {
      return { routes: filterRoutes(mocks, { min, max }), source: 'mock' as const };
    }
    return rejectWithValue(apiError(error));
  }
});

export const fetchSeaRouteFeed = thunk('seaRoutes/fetchSeaRouteFeed', async (
  query: { sea_route_id?: number; next?: boolean }, { getState, rejectWithValue, signal },
) => {
  const guest = !getState().auth.user;
  const mockRoute = () => {
    const id = query.next && query.sea_route_id ? nextRouteId(mocks, query.sea_route_id) : query.sea_route_id;
    return id === undefined ? mocks[0] : mocks.find(route => route.id === id);
  };
  if (mockOnly) {
    const route = mockRoute();
    return route ? { route, source: 'mock' as const } : rejectWithValue('Морской маршрут не найден');
  }
  try {
    const response = await seaRoutesApi.seaRoutes.getSeaRouteFeed(query, { signal });
    return { route: fromApi(response.data), source: 'api' as const };
  } catch (error) {
    if (!signal.aborted && guest && backendUnavailable(error)) {
      const route = mockRoute();
      if (route) return { route, source: 'mock' as const };
    }
    return rejectWithValue(apiError(error));
  }
});

export const fetchSeaRouteDraft = thunk('seaRoutes/fetchSeaRouteDraft', async (_, { rejectWithValue, signal }) => {
  try { return fromApi((await seaRoutesApi.seaRoutes.getSeaRouteDraft({ signal })).data); }
  catch (error) {
    // Отсутствие черновика — штатное состояние первой стадии формы.
    if ((error as { response?: { status: number } }).response?.status === 404) return null;
    return rejectWithValue(apiError(error));
  }
});
export const createSeaRouteDraft = thunk('seaRoutes/createSeaRouteDraft', async (
  data: { name: string; image: File; video: File }, { rejectWithValue, signal },
) => {
  try { return fromApi((await seaRoutesApi.seaRoutes.createSeaRouteDraft(data, { signal })).data); }
  catch (error) { return rejectWithValue(apiError(error)); }
});
export const publishSeaRoute = thunk('seaRoutes/publishSeaRoute', async (
  data: { description: string; distance_nautical_miles: number; average_port_delay_hours: number }, { rejectWithValue, signal },
) => {
  try { return fromApi((await seaRoutesApi.seaRoutes.publishSeaRoute(data, { signal })).data); }
  catch (error) { return rejectWithValue(apiError(error)); }
});
export const deleteSeaRoute = thunk('seaRoutes/deleteSeaRoute', async (id: number, { rejectWithValue, signal }) => {
  try { await seaRoutesApi.seaRoutes.deleteSeaRoute(id, { signal }); return id; }
  catch (error) { return rejectWithValue(apiError(error)); }
});
export const setSeaRouteLike = thunk('seaRoutes/setSeaRouteLike', async (
  data: { id: number; value: number }, { rejectWithValue, signal },
) => {
  try {
    const response = await seaRoutesApi.seaRoutes.setSeaRouteLike(data.id, { value: data.value }, { signal });
    return { ...fromApi(response.data), isLiked: data.value === 1 };
  } catch (error) { return rejectWithValue(apiError(error)); }
});

const operations = [fetchSeaRoutes, fetchSeaRouteFeed, fetchSeaRouteDraft, createSeaRouteDraft, publishSeaRoute, deleteSeaRoute, setSeaRouteLike] as const;
function current(state: SeaRoutesState, action: { type: string; meta: { requestId: string } }) {
  const prefix = action.type.replace(/\/(fulfilled|rejected)$/, '');
  return state.requests[action.meta.requestId] && state.latest[prefix] === action.meta.requestId;
}
const seaRoutesSlice = createSlice({
  name: 'seaRoutes', initialState,
  reducers: {
    setDistanceFilter(state, action: PayloadAction<DistanceFilter>) { state.filter = action.payload; },
    applyDistanceFilter(state) { state.appliedFilter = { ...state.filter }; },
    clearSeaRoutesError(state) { state.error = null; },
  },
  extraReducers: builder => {
    builder
      .addCase(loggedOut, () => initialState)
      .addCase(authSucceeded, state => ({ ...initialState, filter: state.filter, appliedFilter: state.appliedFilter }))
      .addCase(fetchSeaRoutes.fulfilled, (state, action) => {
        if (!current(state, action)) return;
        state.routes = action.payload.routes; state.source = action.payload.source;
      })
      .addCase(fetchSeaRouteFeed.fulfilled, (state, action) => {
        if (!current(state, action)) return;
        state.feed = action.payload.route; state.source = action.payload.source;
      })
      .addCase(fetchSeaRouteDraft.fulfilled, (state, action) => { if (current(state, action)) state.draft = action.payload; })
      .addCase(createSeaRouteDraft.fulfilled, (state, action) => { if (current(state, action)) state.draft = action.payload; })
      .addCase(publishSeaRoute.fulfilled, (state, action) => { if (current(state, action)) state.draft = null; })
      .addCase(deleteSeaRoute.fulfilled, (state, action) => {
        if (!current(state, action)) return;
        state.routes = state.routes.filter(route => route.id !== action.payload);
        if (state.feed?.id === action.payload) state.feed = null;
      })
      .addCase(setSeaRouteLike.fulfilled, (state, action) => {
        if (!current(state, action)) return;
        if (state.feed?.id === action.payload.id) state.feed = action.payload;
        state.routes = state.routes.map(route => route.id === action.payload.id ? action.payload : route);
      })
      .addMatcher(isAnyOf(...operations.map(operation => operation.pending)), (state, action) => {
        state.requests[action.meta.requestId] = true;
        state.latest[action.type.replace(/\/pending$/, '')] = action.meta.requestId;
        state.loading = true; state.error = null;
        if (action.type === fetchSeaRoutes.pending.type) state.routes = [];
        if (action.type === fetchSeaRouteFeed.pending.type) state.feed = null;
      })
      .addMatcher(isAnyOf(...operations.map(operation => operation.rejected)), (state, action) => {
        if (current(state, action) && !action.meta.aborted) state.error = action.payload ?? 'Ошибка запроса.';
      })
      .addMatcher(isAnyOf(...operations.flatMap(operation => [operation.fulfilled, operation.rejected])), (state, action) => {
        delete state.requests[action.meta.requestId];
        state.loading = Object.keys(state.requests).length > 0;
      });
  },
});
export const { setDistanceFilter, applyDistanceFilter, clearSeaRoutesError } = seaRoutesSlice.actions;
export default seaRoutesSlice.reducer;
