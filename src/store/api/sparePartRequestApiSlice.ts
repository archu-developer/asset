import { apiSlice } from './apiSlice';

export const sparePartRequestApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Branch user endpoints
        getMyRequests: builder.query<any[], void>({
            query: () => '/spare-part-requests/my',
            providesTags: ['SparePartRequest'],
        }),
        createRequest: builder.mutation({
            query: (data) => ({ url: '/spare-part-requests', method: 'POST', body: data }),
            invalidatesTags: ['SparePartRequest'],
        }),
        updateRequest: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/spare-part-requests/${id}`, method: 'PUT', body: data }),
            invalidatesTags: ['SparePartRequest'],
        }),
        submitRequest: builder.mutation({
            query: (id: number) => ({ url: `/spare-part-requests/${id}/submit`, method: 'POST' }),
            invalidatesTags: ['SparePartRequest'],
        }),
        cancelRequest: builder.mutation({
            query: (id: number) => ({ url: `/spare-part-requests/${id}/cancel`, method: 'POST' }),
            invalidatesTags: ['SparePartRequest'],
        }),
        getRequestById: builder.query<any, number>({
            query: (id) => `/spare-part-requests/${id}`,
            providesTags: ['SparePartRequest'],
        }),

        // Admin endpoints
        getAllRequests: builder.query<any[], { status?: string; branchId?: number } | void>({
            query: (params) => ({ url: '/spare-part-requests', params: params || {} }),
            providesTags: ['SparePartRequest'],
        }),
        reviewRequest: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/spare-part-requests/${id}/review`, method: 'POST', body: data }),
            invalidatesTags: ['SparePartRequest'],
        }),
        fulfillRequest: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/spare-part-requests/${id}/fulfill`, method: 'POST', body: data }),
            invalidatesTags: ['SparePartRequest', 'Stock', 'Transfer'],
        }),
    }),
});

export const {
    useGetMyRequestsQuery,
    useCreateRequestMutation,
    useUpdateRequestMutation,
    useSubmitRequestMutation,
    useCancelRequestMutation,
    useGetRequestByIdQuery,
    useGetAllRequestsQuery,
    useReviewRequestMutation,
    useFulfillRequestMutation,
} = sparePartRequestApiSlice;
