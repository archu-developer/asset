import { apiSlice } from './apiSlice';

export const transferApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Admin
        createTransfer: builder.mutation({
            query: (data) => ({ url: '/transfers', method: 'POST', body: data }),
            invalidatesTags: ['Transfer', 'Stock', 'Movement'],
        }),
        getAllTransfers: builder.query<any[], void>({
            query: () => '/transfers',
            providesTags: ['Transfer'],
        }),
        dispatchTransfer: builder.mutation({
            query: (id: number) => ({ url: `/transfers/${id}/dispatch`, method: 'POST' }),
            invalidatesTags: ['Transfer', 'Stock'],
        }),

        // Branch
        getMyBranchTransfers: builder.query<any[], void>({
            query: () => '/transfers/my-branch',
            providesTags: ['Transfer'],
        }),
        acknowledgeTransfer: builder.mutation({
            query: (id: number) => ({ url: `/transfers/${id}/acknowledge`, method: 'POST' }),
            invalidatesTags: ['Transfer', 'Stock'],
        }),

        // History
        getMyBranchHistory: builder.query<any[], void>({
            query: () => '/transfers/history/my-branch',
            providesTags: ['Transfer'],
        }),
    }),
});

export const {
    useCreateTransferMutation,
    useGetAllTransfersQuery,
    useDispatchTransferMutation,
    useGetMyBranchTransfersQuery,
    useAcknowledgeTransferMutation,
    useGetMyBranchHistoryQuery,
} = transferApiSlice;
