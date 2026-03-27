import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../auth/authApi';

export const eventExpensesApi = createApi({
  reducerPath: 'eventExpensesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['EventExpenses'],
  endpoints: (builder) => ({
    getExpenses: builder.query({
      query: (eventId) => `/events/${eventId}/expenses`,
      providesTags: (result, error, eventId) => [{ type: 'EventExpenses', id: eventId }]
    }),
    addExpense: builder.mutation({
      query: ({ eventId, description, amount, category, receiptUrl }) => ({
        url: `/events/${eventId}/expenses`,
        method: 'POST',
        body: { description, amount, category, receiptUrl }
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventExpenses', id: eventId }]
    }),
    updateExpense: builder.mutation({
      query: ({ eventId, expenseId, description, amount, category, receiptUrl }) => ({
        url: `/events/${eventId}/expenses/${expenseId}`,
        method: 'PATCH',
        body: { description, amount, category, receiptUrl }
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventExpenses', id: eventId }]
    }),
    deleteExpense: builder.mutation({
      query: ({ eventId, expenseId }) => ({
        url: `/events/${eventId}/expenses/${expenseId}`,
        method: 'DELETE'
      }),
      invalidatesTags: (result, error, { eventId }) => [{ type: 'EventExpenses', id: eventId }]
    })
  })
});

export const {
  useGetExpensesQuery,
  useAddExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation
} = eventExpensesApi;
