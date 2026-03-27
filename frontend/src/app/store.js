import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from '../features/auth/authApi';
import { familiesApi } from '../features/families/familiesApi';
import { alertsApi } from '../features/alerts/alertsApi';
import { visitsApi } from '../features/visits/visitsApi';
import { eventsApi } from '../features/events/eventsApi';
import { eventFoodApi } from '../features/events/eventFoodApi';
import { eventExpensesApi } from '../features/events/eventExpensesApi';
import authReducer from '../features/auth/authSlice';

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [familiesApi.reducerPath]: familiesApi.reducer,
    [alertsApi.reducerPath]: alertsApi.reducer,
    [visitsApi.reducerPath]: visitsApi.reducer,
    [eventsApi.reducerPath]: eventsApi.reducer,
    [eventFoodApi.reducerPath]: eventFoodApi.reducer,
    [eventExpensesApi.reducerPath]: eventExpensesApi.reducer,
    auth: authReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [],
        ignoredPaths: []
      }
    }).concat(authApi.middleware, familiesApi.middleware, alertsApi.middleware, visitsApi.middleware, eventsApi.middleware, eventFoodApi.middleware, eventExpensesApi.middleware)
});

setupListeners(store.dispatch);
