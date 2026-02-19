import { apiSlice } from './apiSlice';

export const procurementApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getProcurementRequests: builder.query<any[], void>({
            query: () => '/procurement',
            providesTags: ['Procurement'],
        }),
        createProcurementRequest: builder.mutation({
            query: (request) => ({
                url: '/procurement',
                method: 'POST',
                body: request,
            }),
            invalidatesTags: ['Procurement'],
        }),
        approveProcurementRequest: builder.mutation({
            query: ({ id, comments }) => ({
                url: `/procurement/${id}/approve`,
                method: 'POST',
                body: { comments },
            }),
            invalidatesTags: ['Procurement', 'Stock'],
        }),
        recordGRN: builder.mutation({
            query: ({ id, grnNumber }) => ({
                url: `/procurement/${id}/grn`,
                method: 'POST',
                body: { grnNumber },
            }),
            invalidatesTags: ['Procurement', 'Stock'],
        }),
        declineProcurementRequest: builder.mutation({
            query: ({ id, reason }) => ({
                url: `/procurement/${id}/decline`,
                method: 'POST',
                body: { reason },
            }),
            invalidatesTags: ['Procurement'],
        }),
        receiveProcurementAssets: builder.mutation({
            query: ({ id, assets }) => ({
                url: `/assets/procure/${id}`,
                method: 'POST',
                body: assets,
            }),
            invalidatesTags: ['Procurement', 'Stock'],
        }),
    }),
});

export const {
    useGetProcurementRequestsQuery,
    useCreateProcurementRequestMutation,
    useApproveProcurementRequestMutation,
    useRecordGRNMutation,
    useDeclineProcurementRequestMutation,
    useReceiveProcurementAssetsMutation,
} = procurementApiSlice;
