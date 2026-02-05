import { apiSlice } from './apiSlice';

export const authApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation({
            query: (credentials) => ({
                url: '/auth/login',
                method: 'POST',
                body: credentials,
            }),
        }),
        refresh: builder.mutation({
            query: (tokens) => ({
                url: '/auth/refresh',
                method: 'POST',
                body: tokens,
            }),
        }),
    }),
});

export const { useLoginMutation, useRefreshMutation } = authApiSlice;
