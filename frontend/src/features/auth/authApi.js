import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.tokens?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    // Try to refresh token
    const refreshToken = localStorage.getItem('refreshToken');

    if (refreshToken) {
      const refreshResult = await baseQuery({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken }
      }, api, extraOptions);

      if (refreshResult.data) {
        // Store new tokens
        const { setTokens } = await import('./authSlice');
        api.dispatch(setTokens(refreshResult.data));
        // Retry original request
        result = await baseQuery(args, api, extraOptions);
      } else {
        // Refresh failed, clear auth
        const { clearAuth } = await import('./authSlice');
        api.dispatch(clearAuth());
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
  }

  return result;
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials
      })
    }),
    signup: builder.mutation({
      query: (userData) => ({
        url: '/auth/signup',
        method: 'POST',
        body: userData
      })
    }),
    sendVerification: builder.mutation({
      query: () => ({
        url: '/auth/verify/send',
        method: 'POST'
      })
    }),
    checkVerification: builder.mutation({
      query: (code) => ({
        url: '/auth/verify/check',
        method: 'POST',
        body: { code }
      })
    }),
    confirmOptIn: builder.mutation({
      query: () => ({
        url: '/auth/opt-in/confirm',
        method: 'POST'
      })
    }),
    refreshToken: builder.mutation({
      query: (refreshToken) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken }
      })
    }),
    logout: builder.mutation({
      query: (refreshToken) => ({
        url: '/auth/logout',
        method: 'POST',
        body: { refreshToken }
      })
    }),
    updateProfile: builder.mutation({
      query: (name) => ({
        url: '/auth/profile',
        method: 'PATCH',
        body: { name }
      })
    }),
    changePassword: builder.mutation({
      query: ({ currentPassword, newPassword }) => ({
        url: '/auth/change-password',
        method: 'POST',
        body: { currentPassword, newPassword }
      })
    }),
    updatePhone: builder.mutation({
      query: (phone) => ({
        url: '/auth/phone',
        method: 'PATCH',
        body: { phone }
      })
    })
  })
});

export const {
  useLoginMutation,
  useSignupMutation,
  useSendVerificationMutation,
  useCheckVerificationMutation,
  useConfirmOptInMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useUpdatePhoneMutation
} = authApi;

export { baseQueryWithReauth };
