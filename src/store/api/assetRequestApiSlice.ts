import { apiSlice } from './apiSlice';

export const assetRequestApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Branch user endpoints
        getMyRequests: builder.query<any[], void>({
            query: () => '/asset-requests/my',
            providesTags: ['AssetRequest'],
        }),
        createRequest: builder.mutation({
            query: (data) => ({ url: '/asset-requests', method: 'POST', body: data }),
            invalidatesTags: ['AssetRequest'],
        }),
        updateRequest: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/asset-requests/${id}`, method: 'PUT', body: data }),
            invalidatesTags: ['AssetRequest'],
        }),
        submitRequest: builder.mutation({
            query: (id: number) => ({ url: `/asset-requests/${id}/submit`, method: 'POST' }),
            invalidatesTags: ['AssetRequest'],
        }),
        cancelRequest: builder.mutation({
            query: (id: number) => ({ url: `/asset-requests/${id}/cancel`, method: 'POST' }),
            invalidatesTags: ['AssetRequest'],
        }),
        getRequestById: builder.query<any, number>({
            query: (id) => `/asset-requests/${id}`,
            providesTags: ['AssetRequest'],
        }),

        // Admin endpoints
        getAllRequests: builder.query<any[], { status?: string; branchId?: number } | void>({
            query: (params) => ({ url: '/asset-requests', params: params || {} }),
            providesTags: ['AssetRequest'],
        }),
        reviewRequest: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/asset-requests/${id}/review`, method: 'POST', body: data }),
            invalidatesTags: ['AssetRequest'],
        }),
        fulfillRequest: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/asset-requests/${id}/fulfill`, method: 'POST', body: data }),
            invalidatesTags: ['AssetRequest', 'Stock', 'Transfer'],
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
} = assetRequestApiSlice;
