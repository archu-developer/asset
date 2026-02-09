import { apiSlice } from './apiSlice';

export const maintenanceApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMaintenanceTickets: builder.query<any[], void>({
            query: () => '/maintenance/tickets',
            providesTags: ['Maintenance'],
        }),
        createMaintenanceTicket: builder.mutation<any, Partial<any>>({
            query: (ticket) => ({
                url: '/maintenance/tickets',
                method: 'POST',
                body: ticket,
            }),
            invalidatesTags: ['Maintenance'],
        }),
        updateMaintenanceTicketStatus: builder.mutation<any, { id: number; status: string }>({
            query: ({ id, status }) => ({
                url: `/maintenance/tickets/${id}/status`,
                method: 'PUT',
                body: status,
            }),
            invalidatesTags: ['Maintenance'],
        }),
        getMaintenanceRecords: builder.query<any[], void>({
            query: () => '/maintenance/records',
            providesTags: ['Maintenance'],
        }),
        createMaintenanceRecord: builder.mutation<any, Partial<any>>({
            query: (record) => ({
                url: '/maintenance/records',
                method: 'POST',
                body: record,
            }),
            invalidatesTags: ['Maintenance', 'Stock'],
        }),
    }),
});

export const {
    useGetMaintenanceTicketsQuery,
    useCreateMaintenanceTicketMutation,
    useUpdateMaintenanceTicketStatusMutation,
    useGetMaintenanceRecordsQuery,
    useCreateMaintenanceRecordMutation,
} = maintenanceApiSlice;
