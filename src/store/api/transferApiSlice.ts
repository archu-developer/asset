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

        // Transfer Condition Images
        uploadTransferImages: builder.mutation<any, { transferId: number; files: File[]; assetUnitId?: number }>({
            query: ({ transferId, files, assetUnitId }) => {
                const formData = new FormData();
                files.forEach((file) => formData.append('files', file));
                return {
                    url: `/transfers/${transferId}/images`,
                    params: { assetUnitId },
                    method: 'POST',
                    body: formData,
                    formData: true,
                };
            },
            invalidatesTags: ['Transfer'],
        }),
        getTransferImages: builder.query<any[], number>({
            query: (transferId) => `/transfers/${transferId}/images`,
            providesTags: ['Transfer'],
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
    useUploadTransferImagesMutation,
    useGetTransferImagesQuery,
    useGetMyBranchTransfersQuery,
    useAcknowledgeTransferMutation,
    useGetMyBranchHistoryQuery,
} = transferApiSlice;
