import { apiSlice } from './apiSlice';

export const amcApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAMCContracts: builder.query({
            query: (params?: { vendorId?: number; status?: string }) => ({ url: '/amc', params }),
            providesTags: ['AMC'],
        }),
        getAMCContract: builder.query({
            query: (id: number) => `/amc/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'AMC' as const, id }],
        }),
        createAMCContract: builder.mutation({
            query: (body) => ({ url: '/amc', method: 'POST', body }),
            invalidatesTags: ['AMC', 'AMCSchedule'],
        }),
        updateAMCContract: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/amc/${id}`, method: 'PUT', body }),
            invalidatesTags: ['AMC'],
        }),
        deleteAMCContract: builder.mutation({
            query: (id: number) => ({ url: `/amc/${id}`, method: 'DELETE' }),
            invalidatesTags: ['AMC'],
        }),
        getAMCAlerts: builder.query({
            query: () => '/amc/expiring',
            providesTags: ['AMC'],
        }),
        // Payment schedules
        getAmcPaymentSchedules: builder.query({
            query: (amcId: number) => `/amc/${amcId}/payment-schedules`,
            providesTags: ['AMCSchedule'],
        }),
        generateAmcPaymentSchedule: builder.mutation({
            query: (amcId: number) => ({ url: `/amc/${amcId}/generate-schedule`, method: 'POST' }),
            invalidatesTags: ['AMCSchedule'],
        }),
        markAmcPaymentPaid: builder.mutation({
            query: (scheduleId: number) => ({
                url: `/amc/payment-schedules/${scheduleId}/mark-paid`,
                method: 'POST',
            }),
            invalidatesTags: ['AMCSchedule', 'Dashboard'],
        }),
        getUpcomingAmcPayments: builder.query({
            query: (daysAhead?: number) => ({ url: '/amc/upcoming-payments', params: { daysAhead } }),
            providesTags: ['AMCSchedule'],
        }),
        getAmcPaymentHistory: builder.query({
            query: (params?: { vendorId?: number; assetUnitId?: number; fromDate?: string; toDate?: string; status?: string }) =>
                ({ url: '/amc/payment-history', params }),
            providesTags: ['AMCSchedule'],
        }),
    }),
});

export const {
    useGetAMCContractsQuery,
    useGetAMCContractQuery,
    useCreateAMCContractMutation,
    useUpdateAMCContractMutation,
    useDeleteAMCContractMutation,
    useGetAMCAlertsQuery,
    useGetAmcPaymentSchedulesQuery,
    useGenerateAmcPaymentScheduleMutation,
    useMarkAmcPaymentPaidMutation,
    useGetUpcomingAmcPaymentsQuery,
    useGetAmcPaymentHistoryQuery,
} = amcApiSlice;
