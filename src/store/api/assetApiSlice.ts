import { apiSlice } from './apiSlice';

export const assetApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAssets: builder.query<any[], void>({
            query: () => '/assets',
            providesTags: ['Asset'],
        }),
        getAsset: builder.query<any, number>({
            query: (id) => `/assets/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Asset', id }],
        }),
        createAsset: builder.mutation({
            query: (newAsset) => ({
                url: '/assets',
                method: 'POST',
                body: newAsset,
            }),
            invalidatesTags: ['Asset'],
        }),
        updateAsset: builder.mutation({
            query: ({ id, ...rest }) => ({
                url: `/assets/${id}`,
                method: 'PUT',
                body: rest,
            }),
            invalidatesTags: (_result, _error, { id }) => ['Asset', { type: 'Asset', id }],
        }),
        deleteAsset: builder.mutation({
            query: (id) => ({
                url: `/assets/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Asset'],
        }),
        getAssetHistory: builder.query<any[], number>({
            query: (id) => `/assets/${id}/history`,
            providesTags: (_result, _error, id) => [{ type: 'Asset', id: `HISTORY-${id}` }],
        }),
    }),
});

export const {
    useGetAssetsQuery,
    useGetAssetQuery,
    useCreateAssetMutation,
    useUpdateAssetMutation,
    useDeleteAssetMutation,
    useGetAssetHistoryQuery,
} = assetApiSlice;
