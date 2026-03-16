import { apiSlice } from './apiSlice';

export const vendorContractApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getVendorContracts: builder.query({
            query: (params?: { vendorId?: number; status?: string }) => ({ url: '/vendor-contracts', params }),
            providesTags: ['VendorContract'],
        }),
        getVendorContract: builder.query({
            query: (id: number) => `/vendor-contracts/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'VendorContract' as const, id }],
        }),
        createVendorContract: builder.mutation({
            query: (body) => ({ url: '/vendor-contracts', method: 'POST', body }),
            invalidatesTags: ['VendorContract'],
        }),
        updateVendorContract: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/vendor-contracts/${id}`, method: 'PUT', body }),
            invalidatesTags: ['VendorContract'],
        }),
        deleteVendorContract: builder.mutation({
            query: (id: number) => ({ url: `/vendor-contracts/${id}`, method: 'DELETE' }),
            invalidatesTags: ['VendorContract'],
        }),
        approveVendorContract: builder.mutation({
            query: (id: number) => ({ url: `/vendor-contracts/${id}/approve`, method: 'POST' }),
            invalidatesTags: ['VendorContract'],
        }),
        rejectVendorContract: builder.mutation({
            query: ({ id, reason }: { id: number; reason?: string }) => ({
                url: `/vendor-contracts/${id}/reject`,
                method: 'POST',
                body: { reason },
            }),
            invalidatesTags: ['VendorContract'],
        }),
    }),
});

export const {
    useGetVendorContractsQuery,
    useGetVendorContractQuery,
    useCreateVendorContractMutation,
    useUpdateVendorContractMutation,
    useDeleteVendorContractMutation,
    useApproveVendorContractMutation,
    useRejectVendorContractMutation,
} = vendorContractApiSlice;
