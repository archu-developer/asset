import { apiSlice } from './apiSlice';

export const movementApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        transferAsset: builder.mutation({
            query: (transferData) => ({
                url: '/movement/transfer',
                method: 'POST',
                body: transferData,
            }),
            invalidatesTags: ['Asset'],
        }),
        getMovementHistory: builder.query<any[], number>({
            query: (assetId) => `/movement/history/${assetId}`,
        }),
    }),
});

export const {
    useTransferAssetMutation,
    useGetMovementHistoryQuery,
} = movementApiSlice;
