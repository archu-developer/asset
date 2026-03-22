import { apiSlice } from './apiSlice';

export const depreciationApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getDepreciations: builder.query({
            query: (params?: { assetUnitId?: number }) => ({ url: '/depreciation', params }),
            providesTags: ['Depreciation'],
        }),
        getDepreciation: builder.query({
            query: (id: number) => `/depreciation/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'Depreciation' as const, id }],
        }),
        createDepreciation: builder.mutation({
            query: (body) => ({ url: '/depreciation', method: 'POST', body }),
            invalidatesTags: ['Depreciation'],
        }),
        calculateDepreciation: builder.mutation({
            query: (id: number) => ({ url: `/depreciation/${id}/recalculate`, method: 'POST' }),
            invalidatesTags: ['Depreciation'],
        }),
        updateDepreciation: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/depreciation/${id}`, method: 'PUT', body }),
            invalidatesTags: ['Depreciation'],
        }),
        deleteDepreciation: builder.mutation({
            query: (id: number) => ({ url: `/depreciation/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Depreciation'],
        }),
    }),
});

export const {
    useGetDepreciationsQuery,
    useGetDepreciationQuery,
    useCreateDepreciationMutation,
    useCalculateDepreciationMutation,
    useUpdateDepreciationMutation,
    useDeleteDepreciationMutation,
} = depreciationApiSlice;
