import { apiSlice } from './apiSlice';

export const leasingApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getClients: builder.query<any[], void>({
            query: () => '/leasing/clients',
            providesTags: ['Leasing'],
        }),
        createClient: builder.mutation<any, any>({
            query: (client) => ({
                url: '/leasing/clients',
                method: 'POST',
                body: client,
            }),
            invalidatesTags: ['Leasing'],
        }),
        getAgreements: builder.query<any[], void>({
            query: () => '/leasing/agreements',
            providesTags: ['Leasing'],
        }),
        getAgreement: builder.query<any, number>({
            query: (id) => `/leasing/agreements/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Leasing', id }],
        }),
        createAgreement: builder.mutation<any, any>({
            query: (agreement) => ({
                url: '/leasing/agreements',
                method: 'POST',
                body: agreement,
            }),
            invalidatesTags: ['Leasing'],
        }),
        reserveAssets: builder.mutation<any, { agreementId: number; categoryQuantities: Record<number, number> }>({
            query: ({ agreementId, categoryQuantities }) => ({
                url: `/leasing/contracts/${agreementId}/reserve`,
                method: 'POST',
                body: categoryQuantities,
            }),
            invalidatesTags: ['Leasing', 'Stock'],
        }),
        getPendingDispatches: builder.query<any[], void>({
            query: () => '/leasing/dispatch/pending',
            providesTags: ['Leasing', 'Stock'],
        }),
        dispatchAsset: builder.mutation<any, { assetId: number; agreementId: number; siteId?: number }>({
            query: (dispatchData) => ({
                url: '/leasing/dispatch',
                method: 'POST',
                body: dispatchData,
            }),
            invalidatesTags: ['Leasing', 'Stock'],
        }),
        acknowledgeDispatch: builder.mutation<any, { dispatchId: number; acknowledgedDate: string }>({
            query: (ackData) => ({
                url: '/leasing/dispatch/acknowledge',
                method: 'POST',
                body: ackData,
            }),
            invalidatesTags: ['Leasing', 'Stock'],
        }),
        acknowledgeReturn: builder.mutation<any, { assetId: number; condition: number; comments: string }>({
            query: (returnData) => ({
                url: '/leasing/return',
                method: 'POST',
                body: returnData,
            }),
            invalidatesTags: ['Leasing', 'Stock'],
        }),
        createServiceTicket: builder.mutation<any, any>({
            query: (ticket) => ({
                url: '/leasing/tickets',
                method: 'POST',
                body: ticket,
            }),
            invalidatesTags: ['Leasing'],
        }),
        performAssetSwap: builder.mutation<any, { ticketId: number; replacementAssetId: number; reason: string }>({
            query: (swapData) => ({
                url: '/leasing/swap',
                method: 'POST',
                body: swapData,
            }),
            invalidatesTags: ['Leasing', 'Stock'],
        }),
        generateInvoice: builder.mutation<any, { agreementId: number; month: string }>({
            query: ({ agreementId, month }) => ({
                url: `/leasing/agreements/${agreementId}/generate-invoice`,
                method: 'POST',
                body: month,
            }),
            invalidatesTags: ['Leasing'],
        }),
        getClientInvoices: builder.query<any[], number>({
            query: (clientId) => `/leasing/clients/${clientId}/invoices`,
            providesTags: ['Leasing'],
        }),
    }),
});

export const {
    useGetClientsQuery,
    useCreateClientMutation,
    useGetAgreementsQuery,
    useGetAgreementQuery,
    useCreateAgreementMutation,
    useReserveAssetsMutation,
    useGetPendingDispatchesQuery,
    useDispatchAssetMutation,
    useAcknowledgeDispatchMutation,
    useAcknowledgeReturnMutation,
    useCreateServiceTicketMutation,
    usePerformAssetSwapMutation,
    useGenerateInvoiceMutation,
    useGetClientInvoicesQuery,
} = leasingApiSlice;
