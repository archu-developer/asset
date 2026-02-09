import { apiSlice } from './apiSlice';

export const partMovementApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        requestTransfer: builder.mutation({
            query: (transferData) => ({
                url: '/part-movements/request',
                method: 'POST',
                body: transferData,
            }),
            invalidatesTags: ['Stock', 'Movement'],
        }),
        approveTransfer: builder.mutation<any, number>({
            query: (id) => ({
                url: `/part-movements/${id}/approve`,
                method: 'POST',
            }),
            invalidatesTags: ['Stock', 'Movement'],
        }),
        dispatchPart: builder.mutation<any, number>({
            query: (id) => ({
                url: `/part-movements/${id}/dispatch`,
                method: 'POST',
            }),
            invalidatesTags: ['Stock', 'Movement'],
        }),
        acknowledgeReceipt: builder.mutation<any, number>({
            query: (id) => ({
                url: `/part-movements/${id}/acknowledge`,
                method: 'POST',
            }),
            invalidatesTags: ['Stock', 'Movement'],
        }),
        getPendingMovements: builder.query<any[], void>({
            query: () => '/part-movements/pending',
            providesTags: ['Movement'],
        }),
        getMovementHistory: builder.query<any[], number>({
            query: (partMasterId) => `/part-movements/history/${partMasterId}`,
            providesTags: ['Movement'],
        }),
    }),
});

export const {
    useRequestTransferMutation,
    useApproveTransferMutation,
    useDispatchPartMutation,
    useAcknowledgeReceiptMutation,
    useGetPendingMovementsQuery,
    useGetMovementHistoryQuery,
} = partMovementApiSlice;
