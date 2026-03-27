import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../auth/authApi';

export const familiesApi = createApi({
  reducerPath: 'familiesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Family', 'Families'],
  endpoints: (builder) => ({
    // List all families user belongs to
    getFamilies: builder.query({
      query: () => '/families',
      providesTags: ['Families']
    }),

    // Get detailed family info with members and elderly
    getFamilyDetails: builder.query({
      query: (familyId) => `/families/${familyId}`,
      providesTags: (result, error, familyId) => [{ type: 'Family', id: familyId }]
    }),

    // Create new family (user becomes ADMIN)
    createFamily: builder.mutation({
      query: (name) => ({
        url: '/families',
        method: 'POST',
        body: { name }
      }),
      invalidatesTags: ['Families']
    }),

    // Update family name (ADMIN only)
    updateFamily: builder.mutation({
      query: ({ familyId, name }) => ({
        url: `/families/${familyId}`,
        method: 'PATCH',
        body: { name }
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId },
        'Families'
      ]
    }),

    // Delete family (ADMIN only, no elderly)
    deleteFamily: builder.mutation({
      query: (familyId) => ({
        url: `/families/${familyId}`,
        method: 'DELETE'
      }),
      invalidatesTags: ['Families']
    }),

    // Add member to family (ADMIN only)
    addMember: builder.mutation({
      query: ({ familyId, email, role, relationship }) => ({
        url: `/families/${familyId}/members`,
        method: 'POST',
        body: { email, role, relationship }
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId }
      ]
    }),

    // Update member role/relationship (ADMIN only)
    updateMember: builder.mutation({
      query: ({ familyId, memberId, role, relationship }) => ({
        url: `/families/${familyId}/members/${memberId}`,
        method: 'PATCH',
        body: { role, relationship }
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId }
      ]
    }),

    // Remove member from family (ADMIN only)
    removeMember: builder.mutation({
      query: ({ familyId, memberId }) => ({
        url: `/families/${familyId}/members/${memberId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId }
      ]
    }),

    // Leave family (user voluntarily leaves)
    leaveFamily: builder.mutation({
      query: (familyId) => ({
        url: `/families/${familyId}/leave`,
        method: 'POST'
      }),
      invalidatesTags: ['Families']
    }),

    // Add elderly profile (ADMIN/CAREGIVER only)
    addElderly: builder.mutation({
      query: ({ familyId, name, dateOfBirth, phone, timezone }) => ({
        url: `/families/${familyId}/elderly`,
        method: 'POST',
        body: { name, dateOfBirth, phone, timezone }
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId },
        'Families'
      ]
    }),

    // Update elderly profile (ADMIN only)
    updateElderly: builder.mutation({
      query: ({ familyId, elderlyId, ...updates }) => ({
        url: `/families/${familyId}/elderly/${elderlyId}`,
        method: 'PATCH',
        body: updates
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId },
        'Families'
      ]
    }),

    // Delete elderly profile (ADMIN only)
    deleteElderly: builder.mutation({
      query: ({ familyId, elderlyId }) => ({
        url: `/families/${familyId}/elderly/${elderlyId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (result, error, { familyId }) => [
        { type: 'Family', id: familyId },
        'Families'
      ]
    }),

    // Get elderly profiles for family
    getElderlyProfiles: builder.query({
      query: (familyId) => `/families/${familyId}/elderly`,
      providesTags: (result, error, familyId) => [
        { type: 'Family', id: familyId }
      ]
    })
  })
});

export const {
  useGetFamiliesQuery,
  useGetFamilyDetailsQuery,
  useCreateFamilyMutation,
  useUpdateFamilyMutation,
  useDeleteFamilyMutation,
  useAddMemberMutation,
  useUpdateMemberMutation,
  useRemoveMemberMutation,
  useLeaveFamilyMutation,
  useAddElderlyMutation,
  useUpdateElderlyMutation,
  useDeleteElderlyMutation,
  useGetElderlyProfilesQuery
} = familiesApi;
