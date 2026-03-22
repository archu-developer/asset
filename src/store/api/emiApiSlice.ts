import { apiSlice } from './apiSlice';

export const emiApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createEmiSchedule: builder.mutation({
            query: (body: { assetUnitId: number; vendorId: number; totalInstallments: number; totalAmount: number }) => ({
                url: '/emi',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Emi', 'AssetUnit', 'Lifecycle', 'Dashboard'],
        }),
        recordEmiPayment: builder.mutation({
            query: ({ scheduleId, ...body }: { scheduleId: number; paymentId: number; penaltyAmount?: number }) => ({
                url: `/emi/${scheduleId}/pay`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Emi', 'Lifecycle', 'Dashboard'],
        }),
        applyEmiPenalty: builder.mutation({
            query: ({ paymentId, penaltyAmount }: { paymentId: number; penaltyAmount: number }) => ({
                url: `/emi/payments/${paymentId}/penalty`,
                method: 'POST',
                body: penaltyAmount,
            }),
            invalidatesTags: ['Emi', 'Dashboard'],
        }),
        getAllEmiSchedules: builder.query({
            query: (status?: string) => ({
                url: '/emi',
                params: status ? { status } : undefined,
            }),
            providesTags: ['Emi'],
        }),
        getEmiScheduleById: builder.query({
            query: (id: number) => `/emi/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Emi', id }],
        }),
        getOverduePayments: builder.query({
            query: () => '/emi/overdue',
            providesTags: ['Emi'],
        }),
        getUpcomingEmiPayments: builder.query({
            query: (daysAhead?: number) => ({ url: '/emi/upcoming', params: daysAhead ? { daysAhead } : undefined }),
            providesTags: ['Emi'],
        }),
        getBranchEmiSchedules: builder.query({
            query: (branchId: number) => `/emi/branch/${branchId}`,
            providesTags: ['Emi'],
        }),
    }),
});

export const {
    useCreateEmiScheduleMutation,
    useRecordEmiPaymentMutation,
    useApplyEmiPenaltyMutation,
    useGetAllEmiSchedulesQuery,
    useGetEmiScheduleByIdQuery,
    useGetOverduePaymentsQuery,
    useGetUpcomingEmiPaymentsQuery,
    useGetBranchEmiSchedulesQuery,
} = emiApiSlice;
