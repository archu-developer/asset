import { apiSlice } from './apiSlice';

export const movementApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        requestTransfer: builder.mutation({
            query: (transferData) => ({
                url: '/movement/request',
                method: 'POST',
                body: transferData,
            }),
            invalidatesTags: ['Asset'],
        }),
        approveTransfer: builder.mutation<any, number>({
            query: (id) => ({
                url: `/movement/${id}/approve`,
                method: 'POST',
            }),
            invalidatesTags: ['Asset'],
        }),
        dispatchAsset: builder.mutation<any, number>({
            query: (id) => ({
                url: `/movement/${id}/dispatch`,
                method: 'POST',
            }),
            invalidatesTags: ['Asset'],
        }),
        acknowledgeReceipt: builder.mutation<any, number>({
            query: (id) => ({
                url: `/movement/${id}/acknowledge`,
                method: 'POST',
            }),
            invalidatesTags: ['Asset'],
        }),
        getPendingMovements: builder.query<any[], void>({
            query: () => '/movement/pending',
            providesTags: ['Asset'],
        }),
        getMovementHistory: builder.query<any[], number>({
            query: (assetId) => `/movement/history/${assetId}`,
        }),
    }),
});

export const {
    useRequestTransferMutation,
    useApproveTransferMutation,
    useDispatchAssetMutation,
    useAcknowledgeReceiptMutation,
    useGetPendingMovementsQuery,
    useGetMovementHistoryQuery,
} = movementApiSlice;
