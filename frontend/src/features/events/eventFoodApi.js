import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../auth/authApi';

export const eventFoodApi = createApi({
  reducerPath: 'eventFoodApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['EventFood'],
  endpoints: (builder) => ({
    getFoodItems: builder.query({
      query: (eventId) => `/events/${eventId}/food`,
      providesTags: (result, error, eventId) => [{ type: 'EventFood', id: eventId }]
    }),
    addFoodItem: builder.mutation({
      query: ({ eventId, category, itemName, quantity, notes }) => ({
        url: `/events/${eventId}/food`,
        method: 'POST',
        body: { category, itemName, quantity, notes }
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventFood', id: eventId }]
    }),
    assignFoodItem: builder.mutation({
      query: ({ eventId, foodItemId }) => ({
        url: `/events/${eventId}/food/${foodItemId}/assign`,
        method: 'POST'
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventFood', id: eventId }]
    }),
    confirmFoodItem: builder.mutation({
      query: ({ eventId, foodItemId }) => ({
        url: `/events/${eventId}/food/${foodItemId}/confirm`,
        method: 'POST'
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventFood', id: eventId }]
    }),
    unassignFoodItem: builder.mutation({
      query: ({ eventId, foodItemId }) => ({
        url: `/events/${eventId}/food/${foodItemId}/unassign`,
        method: 'POST'
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventFood', id: eventId }]
    }),
    deleteFoodItem: builder.mutation({
      query: ({ eventId, foodItemId }) => ({
        url: `/events/${eventId}/food/${foodItemId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventFood', id: eventId }]
    })
  })
});

export const {
  useGetFoodItemsQuery,
  useAddFoodItemMutation,
  useAssignFoodItemMutation,
  useConfirmFoodItemMutation,
  useUnassignFoodItemMutation,
  useDeleteFoodItemMutation
} = eventFoodApi;
