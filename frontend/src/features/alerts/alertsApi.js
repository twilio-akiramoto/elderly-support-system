import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../auth/authApi';

export const alertsApi = createApi({
  reducerPath: 'alertsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['ActiveAlerts', 'AlertHistory'],
  endpoints: (builder) => ({
    // Get active alerts (auto-polling)
    getActiveAlerts: builder.query({
      query: () => '/alerts/active',
      providesTags: ['ActiveAlerts']
    }),

    // Get all alert history for user's families
    getAllAlertHistory: builder.query({
      query: (limit = 100) => `/alerts/history?limit=${limit}`,
      providesTags: ['AlertHistory']
    }),

    // Get alert history for an elderly
    getAlertHistory: builder.query({
      query: (elderlyId) => `/alerts/history/${elderlyId}`,
      providesTags: ['AlertHistory']
    }),

    // Trigger new alert
    triggerAlert: builder.mutation({
      query: (alertData) => ({
        url: '/alerts/trigger',
        method: 'POST',
        body: alertData
      }),
      invalidatesTags: ['ActiveAlerts']
    }),

    // Acknowledge alert
    acknowledgeAlert: builder.mutation({
      query: (alertId) => ({
        url: `/alerts/${alertId}/acknowledge`,
        method: 'POST'
      }),
      invalidatesTags: ['ActiveAlerts', 'AlertHistory']
    }),

    // Resolve alert
    resolveAlert: builder.mutation({
      query: (alertId) => ({
        url: `/alerts/${alertId}/resolve`,
        method: 'POST'
      }),
      invalidatesTags: ['ActiveAlerts', 'AlertHistory']
    })
  })
});

export const {
  useGetActiveAlertsQuery,
  useGetAllAlertHistoryQuery,
  useGetAlertHistoryQuery,
  useTriggerAlertMutation,
  useAcknowledgeAlertMutation,
  useResolveAlertMutation
} = alertsApi;
