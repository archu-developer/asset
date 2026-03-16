import { apiSlice } from './apiSlice';

export const vendorApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getVendors: builder.query({
            query: (params?: { status?: string; category?: string }) => ({ url: '/vendors', params }),
            providesTags: ['Vendor'],
        }),
        getVendor: builder.query({
            query: (id: number) => `/vendors/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'Vendor' as const, id }],
        }),
        createVendor: builder.mutation({
            query: (body) => ({ url: '/vendors', method: 'POST', body }),
            invalidatesTags: ['Vendor'],
        }),
        updateVendor: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/vendors/${id}`, method: 'PUT', body }),
            invalidatesTags: ['Vendor'],
        }),
        toggleVendorStatus: builder.mutation({
            query: (id: number) => ({ url: `/vendors/${id}/status`, method: 'PUT' }),
            invalidatesTags: ['Vendor'],
        }),
        deleteVendor: builder.mutation({
            query: (id: number) => ({ url: `/vendors/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Vendor'],
        }),
    }),
});

export const {
    useGetVendorsQuery,
    useGetVendorQuery,
    useCreateVendorMutation,
    useUpdateVendorMutation,
    useToggleVendorStatusMutation,
    useDeleteVendorMutation,
} = vendorApiSlice;
