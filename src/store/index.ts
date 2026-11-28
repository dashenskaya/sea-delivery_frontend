import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import auth from './authSlice';
import seaRoutes from './seaRoutesSlice';

export const store = configureStore({ reducer: { auth, seaRoutes } });
// configureStore подключает thunk middleware и Redux DevTools по умолчанию.
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
