import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../auth/authApi';

export const visitsApi = createApi({
  reducerPath: 'visitsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Visits', 'VisitRecommendations'],
  endpoints: (builder) => ({
    // Get all visits for user's families
    getVisits: builder.query({
      query: ({ elderlyId, status, startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (elderlyId) params.append('elderlyId', elderlyId);
        if (status) params.append('status', status);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        return `/visits?${params.toString()}`;
      },
      providesTags: ['Visits']
    }),

    // Get visit recommendations (fair allocation)
    getRecommendations: builder.query({
      query: (familyId) => `/visits/recommendations/${familyId}`,
      providesTags: ['VisitRecommendations']
    }),

    // Create visit slot (ADMIN only)
    createVisit: builder.mutation({
      query: (visitData) => ({
        url: '/visits',
        method: 'POST',
        body: visitData
      }),
      invalidatesTags: ['Visits']
    }),

    // Update visit details
    updateVisit: builder.mutation({
      query: ({ visitId, ...updates }) => ({
        url: `/visits/${visitId}`,
        method: 'PATCH',
        body: updates
      }),
      invalidatesTags: ['Visits']
    }),

    // Volunteer for visit
    volunteerForVisit: builder.mutation({
      query: (visitId) => ({
        url: `/visits/${visitId}/volunteer`,
        method: 'POST'
      }),
      invalidatesTags: ['Visits', 'VisitRecommendations']
    }),

    // Complete visit
    completeVisit: builder.mutation({
      query: ({ visitId, notes }) => ({
        url: `/visits/${visitId}/complete`,
        method: 'POST',
        body: { notes }
      }),
      invalidatesTags: ['Visits', 'VisitRecommendations']
    }),

    // Cancel visit
    cancelVisit: builder.mutation({
      query: (visitId) => ({
        url: `/visits/${visitId}/cancel`,
        method: 'POST'
      }),
      invalidatesTags: ['Visits', 'VisitRecommendations']
    })
  })
});

export const {
  useGetVisitsQuery,
  useGetRecommendationsQuery,
  useCreateVisitMutation,
  useUpdateVisitMutation,
  useVolunteerForVisitMutation,
  useCompleteVisitMutation,
  useCancelVisitMutation
} = visitsApi;
