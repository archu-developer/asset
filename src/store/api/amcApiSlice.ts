import { apiSlice } from './apiSlice';

export const amcApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAMCContracts: builder.query({
            query: (params?: { vendorId?: number; status?: string }) => ({ url: '/amc', params }),
            providesTags: ['AMC'],
        }),
        getAMCContract: builder.query({
            query: (id: number) => `/amc/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'AMC' as const, id }],
        }),
        createAMCContract: builder.mutation({
            query: (body) => ({ url: '/amc', method: 'POST', body }),
            invalidatesTags: ['AMC'],
        }),
        updateAMCContract: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/amc/${id}`, method: 'PUT', body }),
            invalidatesTags: ['AMC'],
        }),
        deleteAMCContract: builder.mutation({
            query: (id: number) => ({ url: `/amc/${id}`, method: 'DELETE' }),
            invalidatesTags: ['AMC'],
        }),
        getAMCAlerts: builder.query({
            query: () => '/amc/alerts',
            providesTags: ['AMC'],
        }),
    }),
});

export const {
    useGetAMCContractsQuery,
    useGetAMCContractQuery,
    useCreateAMCContractMutation,
    useUpdateAMCContractMutation,
    useDeleteAMCContractMutation,
    useGetAMCAlertsQuery,
} = amcApiSlice;
