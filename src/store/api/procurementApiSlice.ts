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
                body: JSON.stringify(comments),
                headers: { 'Content-Type': 'application/json' },
            }),
            invalidatesTags: ['Procurement'],
        }),
    }),
});

export const {
    useGetProcurementRequestsQuery,
    useCreateProcurementRequestMutation,
    useApproveProcurementRequestMutation,
} = procurementApiSlice;
