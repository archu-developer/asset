import { apiSlice } from './apiSlice';

export const maintenanceApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getSchedules: builder.query({
            query: (params?: { assetUnitId?: number; status?: string }) => ({ url: '/maintenance/schedules', params }),
            providesTags: ['Maintenance'],
        }),
        getSchedule: builder.query({
            query: (id: number) => `/maintenance/schedules/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'Maintenance' as const, id }],
        }),
        createSchedule: builder.mutation({
            query: (body) => ({ url: '/maintenance/schedules', method: 'POST', body }),
            invalidatesTags: ['Maintenance'],
        }),
        updateSchedule: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/maintenance/schedules/${id}`, method: 'PUT', body }),
            invalidatesTags: ['Maintenance'],
        }),
        completeMaintenance: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/maintenance/schedules/${id}/complete`, method: 'POST', body }),
            invalidatesTags: ['Maintenance'],
        }),
        getMaintenanceHistory: builder.query({
            query: (params?: { assetUnitId?: number; serviceType?: string; from?: string; to?: string }) => ({
                url: '/maintenance/history',
                params,
            }),
            providesTags: ['Maintenance'],
        }),
        getMaintenanceHistoryById: builder.query({
            query: (id: number) => `/maintenance/history/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'Maintenance' as const, id }],
        }),
        getMaintenanceAlerts: builder.query({
            query: () => '/maintenance/alerts',
            providesTags: ['Maintenance'],
        }),
        getMaintenanceReport: builder.query({
            query: (params?: { month?: number; year?: number }) => ({ url: '/maintenance/report', params }),
            providesTags: ['Maintenance'],
        }),
        deleteSchedule: builder.mutation({
            query: (id: number) => ({ url: `/maintenance/schedules/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Maintenance'],
        }),
        getBillingSchedules: builder.query({
            query: (scheduleId: number) => `/maintenance/schedules/${scheduleId}/billing`,
            providesTags: ['MaintenanceBilling'],
        }),
        generateBillingSchedule: builder.mutation({
            query: ({ scheduleId, numberOfInstallments }: { scheduleId: number; numberOfInstallments: number }) => ({
                url: `/maintenance/schedules/${scheduleId}/generate-billing`,
                method: 'POST',
                body: { numberOfInstallments },
            }),
            invalidatesTags: ['MaintenanceBilling'],
        }),
        markBillingPaid: builder.mutation({
            query: (billingId: number) => ({
                url: `/maintenance/billing/${billingId}/mark-paid`,
                method: 'POST',
            }),
            invalidatesTags: ['MaintenanceBilling', 'Dashboard'],
        }),
        getUpcomingMaintenanceBillings: builder.query({
            query: (daysAhead?: number) => ({ url: '/maintenance/upcoming-billings', params: { daysAhead } }),
            providesTags: ['MaintenanceBilling'],
        }),
    }),
});

export const {
    useGetSchedulesQuery,
    useGetScheduleQuery,
    useCreateScheduleMutation,
    useUpdateScheduleMutation,
    useCompleteMaintenanceMutation,
    useGetMaintenanceHistoryQuery,
    useGetMaintenanceHistoryByIdQuery,
    useGetMaintenanceAlertsQuery,
    useGetMaintenanceReportQuery,
    useDeleteScheduleMutation,
    useGetBillingSchedulesQuery,
    useGenerateBillingScheduleMutation,
    useMarkBillingPaidMutation,
    useGetUpcomingMaintenanceBillingsQuery,
} = maintenanceApiSlice;
