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
        getContractPaymentSchedules: builder.query({
            query: (contractId: number) => `/vendor-contracts/${contractId}/payment-schedules`,
            providesTags: ['VendorContractSchedule'],
        }),
        generateContractPaymentSchedule: builder.mutation({
            query: ({ contractId, numberOfInstallments }: { contractId: number; numberOfInstallments: number }) => ({
                url: `/vendor-contracts/${contractId}/generate-schedule`,
                method: 'POST',
                body: { numberOfInstallments },
            }),
            invalidatesTags: ['VendorContractSchedule'],
        }),
        markContractPaymentPaid: builder.mutation({
            query: (scheduleId: number) => ({
                url: `/vendor-contracts/payment-schedules/${scheduleId}/mark-paid`,
                method: 'POST',
            }),
            invalidatesTags: ['VendorContractSchedule', 'Dashboard'],
        }),
        getUpcomingContractPayments: builder.query({
            query: (daysAhead?: number) => ({ url: '/vendor-contracts/upcoming-payments', params: { daysAhead } }),
            providesTags: ['VendorContractSchedule'],
        }),
        getContractPaymentHistory: builder.query({
            query: (params?: { vendorId?: number; status?: string; fromDate?: string; toDate?: string }) =>
                ({ url: '/vendor-contracts/payment-history', params }),
            providesTags: ['VendorContractSchedule'],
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
    useGetContractPaymentSchedulesQuery,
    useGenerateContractPaymentScheduleMutation,
    useMarkContractPaymentPaidMutation,
    useGetUpcomingContractPaymentsQuery,
    useGetContractPaymentHistoryQuery,
} = vendorContractApiSlice;
