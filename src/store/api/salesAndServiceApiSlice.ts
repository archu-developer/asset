import { apiSlice } from './apiSlice';

export const salesAndServiceApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Customers
        getCustomers: builder.query<any[], void>({
            query: () => '/sales-service/customers',
            providesTags: ['Customer'],
        }),
        getCustomer: builder.query<any, string>({
            query: (id) => `/sales-service/customers/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Customer', id }],
        }),
        createCustomer: builder.mutation<any, any>({
            query: (customer) => ({
                url: '/sales-service/customers',
                method: 'POST',
                body: customer,
            }),
            invalidatesTags: ['Customer'],
        }),
        updateCustomer: builder.mutation<any, { id: string; data: any }>({
            query: ({ id, data }) => ({
                url: `/sales-service/customers/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => ['Customer', { type: 'Customer', id }],
        }),
        deleteCustomer: builder.mutation<any, string>({
            query: (id) => ({
                url: `/sales-service/customers/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Customer'],
        }),

        // Invoices
        getInvoices: builder.query<any[], void>({
            query: () => '/sales-service/invoices',
            providesTags: ['Financial'],
        }),
        getInvoice: builder.query<any, number>({
            query: (id) => `/sales-service/invoices/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Financial', id }],
        }),
        createInvoice: builder.mutation<any, any>({
            query: (invoice) => ({
                url: '/sales-service/invoices',
                method: 'POST',
                body: invoice,
            }),
            invalidatesTags: ['Financial'],
        }),
        reserveParts: builder.mutation<any, { invoiceId: number; partQuantities: Record<number, number> }>({
            query: ({ invoiceId, partQuantities }) => ({
                url: `/sales-service/invoices/${invoiceId}/reserve`,
                method: 'POST',
                body: partQuantities,
            }),
            invalidatesTags: ['Financial', 'Stock'],
        }),
        finalizeInvoice: builder.mutation<any, number>({
            query: (invoiceId) => ({
                url: `/sales-service/invoices/${invoiceId}/finalize`,
                method: 'POST',
            }),
            invalidatesTags: ['Financial', 'Stock'],
        }),
        processSettlement: builder.mutation<any, { invoiceId: number; amount: number; paymentMethod: string }>({
            query: ({ invoiceId, amount, paymentMethod }) => ({
                url: `/sales-service/invoices/${invoiceId}/settle`,
                method: 'POST',
                body: { amount, paymentMethod },
            }),
            invalidatesTags: ['Financial'],
        }),

        // Service & Job Cards
        getJobCards: builder.query<any[], void>({
            query: () => '/sales-service/job-cards',
            providesTags: ['ServiceJob'],
        }),
        createJobCard: builder.mutation<any, any>({
            query: (jobCard) => ({
                url: '/sales-service/job-cards',
                method: 'POST',
                body: jobCard,
            }),
            invalidatesTags: ['ServiceJob'],
        }),
        consumeParts: builder.mutation<any, { jobId: number; partQuantities: Record<number, number> }>({
            query: ({ jobId, partQuantities }) => ({
                url: `/sales-service/job-cards/${jobId}/consume`,
                method: 'POST',
                body: partQuantities,
            }),
            invalidatesTags: ['ServiceJob', 'Stock'],
        }),
        resolveJob: builder.mutation<any, { jobId: number; resolutionDetails: string }>({
            query: ({ jobId, resolutionDetails }) => ({
                url: '/sales-service/resolve-job',
                method: 'POST',
                body: { jobId, resolutionDetails },
            }),
            invalidatesTags: ['ServiceJob'],
        }),

        // Warranty
        logWarrantyReturn: builder.mutation<any, { originalInvoiceId: number; partMasterId: number; quantity: number; reason: string }>({
            query: (data) => ({
                url: '/sales-service/warranty-return',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Stock'],
        }),
        performReplacement: builder.mutation<any, { claimId: number; replacementPartMasterId: number; quantity: number }>({
            query: (data) => ({
                url: '/sales-service/warranty-replace',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Stock'],
        }),
    }),
});

export const {
    useGetCustomersQuery,
    useGetCustomerQuery,
    useCreateCustomerMutation,
    useUpdateCustomerMutation,
    useDeleteCustomerMutation,
    useGetInvoicesQuery,
    useGetInvoiceQuery,
    useCreateInvoiceMutation,
    useReservePartsMutation,
    useFinalizeInvoiceMutation,
    useProcessSettlementMutation,
    useGetJobCardsQuery,
    useCreateJobCardMutation,
    useConsumePartsMutation,
    useResolveJobMutation,
    useLogWarrantyReturnMutation,
    usePerformReplacementMutation,
} = salesAndServiceApiSlice;
