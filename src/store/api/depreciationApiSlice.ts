import { apiSlice } from './apiSlice';

export const depreciationApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getDepreciations: builder.query({
            query: (params?: { assetUnitId?: number }) => ({ url: '/depreciation', params }),
            providesTags: ['Depreciation'],
        }),
        createDepreciation: builder.mutation({
            query: (body) => ({ url: '/depreciation', method: 'POST', body }),
            invalidatesTags: ['Depreciation'],
        }),
        calculateDepreciation: builder.mutation({
            query: (id: number) => ({ url: `/depreciation/${id}/calculate`, method: 'POST' }),
            invalidatesTags: ['Depreciation'],
        }),
    }),
});

export const {
    useGetDepreciationsQuery,
    useCreateDepreciationMutation,
    useCalculateDepreciationMutation,
} = depreciationApiSlice;
