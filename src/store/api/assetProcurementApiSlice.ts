import { apiSlice } from './apiSlice';

export const assetProcurementApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getProcurements: builder.query({
            query: (params?: { vendorId?: number; paymentStatus?: string }) => ({ url: '/asset-procurement', params }),
            providesTags: ['Procurement2'],
        }),
        getProcurement: builder.query({
            query: (id: number) => `/asset-procurement/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'Procurement2' as const, id }],
        }),
        createProcurement: builder.mutation({
            query: (body) => ({ url: '/asset-procurement', method: 'POST', body }),
            invalidatesTags: ['Procurement2'],
        }),
        updateProcurement: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/asset-procurement/${id}`, method: 'PUT', body }),
            invalidatesTags: ['Procurement2'],
        }),
        deleteProcurement: builder.mutation({
            query: (id: number) => ({ url: `/asset-procurement/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Procurement2'],
        }),
        updatePayment: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/asset-procurement/${id}/payment`, method: 'PUT', body }),
            invalidatesTags: ['Procurement2'],
        }),
        getInvoice: builder.query({
            query: (id: number) => `/asset-procurement/${id}/invoice`,
            providesTags: (_r, _e, id) => [{ type: 'Procurement2' as const, id }],
        }),
    }),
});

export const {
    useGetProcurementsQuery,
    useGetProcurementQuery,
    useCreateProcurementMutation,
    useUpdateProcurementMutation,
    useDeleteProcurementMutation,
    useUpdatePaymentMutation,
    useGetInvoiceQuery,
} = assetProcurementApiSlice;
