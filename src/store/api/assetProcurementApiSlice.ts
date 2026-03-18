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
            invalidatesTags: (_r, _e, { id }) => ['Procurement2', { type: 'Procurement2' as const, id: `payments-${id}` }],
        }),
        receiveProcurement: builder.mutation({
            query: (id: number) => ({ url: `/asset-procurement/${id}/receive`, method: 'POST' }),
            invalidatesTags: ['Procurement2', 'Stock', 'Assets'],
        }),
        getInvoice: builder.query({
            query: (id: number) => `/asset-procurement/${id}/invoice`,
            providesTags: (_r, _e, id) => [{ type: 'Procurement2' as const, id }],
        }),
        getPaymentHistory: builder.query({
            query: (id: number) => `/asset-procurement/${id}/payment-history`,
            providesTags: (_r, _e, id) => [{ type: 'Procurement2' as const, id: `payments-${id}` }],
        }),
        getPaymentSchedules: builder.query({
            query: (id: number) => `/asset-procurement/${id}/payment-schedules`,
            providesTags: (_r, _e, id) => [{ type: 'Procurement2' as const, id: `schedules-${id}` }],
        }),
        generatePaymentSchedule: builder.mutation({
            query: ({ id, ...body }: { id: number; numberOfInstallments: number; firstDueDate: string; notes?: string }) => ({
                url: `/asset-procurement/${id}/payment-schedules/generate`,
                method: 'POST',
                body,
            }),
            invalidatesTags: (_r, _e, { id }) => [{ type: 'Procurement2' as const, id: `schedules-${id}` }],
        }),
        markSchedulePaid: builder.mutation({
            query: (scheduleId: number) => ({
                url: `/asset-procurement/payment-schedules/${scheduleId}/mark-paid`,
                method: 'POST',
            }),
            invalidatesTags: ['Procurement2'],
        }),
        getUpcomingPayments: builder.query({
            query: (daysAhead = 30) => `/asset-procurement/upcoming-payments?daysAhead=${daysAhead}`,
            providesTags: ['Procurement2'],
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
    useReceiveProcurementMutation,
    useGetInvoiceQuery,
    useGetPaymentHistoryQuery,
    useGetPaymentSchedulesQuery,
    useGeneratePaymentScheduleMutation,
    useMarkSchedulePaidMutation,
    useGetUpcomingPaymentsQuery,
} = assetProcurementApiSlice;
