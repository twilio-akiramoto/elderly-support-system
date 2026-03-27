import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../auth/authApi';

export const eventsApi = createApi({
  reducerPath: 'eventsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Events', 'EventDetails'],
  endpoints: (builder) => ({
    getEvents: builder.query({
      query: ({ familyGroupId, status, startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (familyGroupId) params.append('familyGroupId', familyGroupId);
        if (status) params.append('status', status);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/events?${params.toString()}`;
      },
      providesTags: ['Events']
    }),
    getEventDetails: builder.query({
      query: (eventId) => `/events/${eventId}`,
      providesTags: (result, error, eventId) => [{ type: 'EventDetails', id: eventId }]
    }),
    createEvent: builder.mutation({
      query: (eventData) => ({
        url: '/events',
        method: 'POST',
        body: eventData
      }),
      invalidatesTags: ['Events']
    }),
    updateRsvp: builder.mutation({
      query: ({ eventId, status }) => ({
        url: `/events/${eventId}/rsvp`,
        method: 'POST',
        body: { status }
      }),
      invalidatesTags: ['Events', 'EventDetails']
    }),
    cancelEvent: builder.mutation({
      query: (eventId) => ({
        url: `/events/${eventId}/cancel`,
        method: 'POST'
      }),
      invalidatesTags: ['Events', 'EventDetails']
    })
  })
});

export const {
  useGetEventsQuery,
  useGetEventDetailsQuery,
  useCreateEventMutation,
  useUpdateRsvpMutation,
  useCancelEventMutation
} = eventsApi;
