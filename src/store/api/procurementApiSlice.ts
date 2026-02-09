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
            invalidatesTags: ['Procurement'],
        }),
        recordGRN: builder.mutation({
            query: ({ id, grnNumber, serialNumbers }) => ({
                url: `/procurement/${id}/grn`,
                method: 'POST',
                body: { grnNumber, serialNumbers },
            }),
            invalidatesTags: ['Procurement', 'Asset'],
        }),
    }),
});

export const {
    useGetProcurementRequestsQuery,
    useCreateProcurementRequestMutation,
    useApproveProcurementRequestMutation,
    useRecordGRNMutation,
} = procurementApiSlice;
