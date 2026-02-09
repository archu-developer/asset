import { apiSlice } from './apiSlice';

export const inventoryAuditApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        verifyInventoryStock: builder.mutation({
            query: (verificationData) => ({
                url: '/inventory-audit/verify',
                method: 'POST',
                body: verificationData,
            }),
            invalidatesTags: ['Stock'],
        }),
        getLowStockInventory: builder.query<any[], void>({
            query: () => '/inventory-audit/low-stock',
            providesTags: ['Stock'],
        }),
        reconcileStock: builder.query<any, { partMasterId: number; branchId: number }>({
            query: ({ partMasterId, branchId }) => `/inventory-audit/reconcile/${partMasterId}/${branchId}`,
        }),
        getAuditCycles: builder.query<any[], void>({
            query: () => '/inventory-audit/cycles',
            providesTags: ['Audit'],
        }),
        createAuditCycle: builder.mutation({
            query: (cycle) => ({
                url: '/inventory-audit/cycles',
                method: 'POST',
                body: cycle,
            }),
            invalidatesTags: ['Audit'],
        }),
        recordAuditVerification: builder.mutation({
            query: (verification) => ({
                url: '/inventory-audit/verifications',
                method: 'POST',
                body: verification,
            }),
            invalidatesTags: ['Audit', 'Stock'],
        }),
    }),
});

export const {
    useVerifyInventoryStockMutation,
    useGetLowStockInventoryQuery,
    useReconcileStockQuery,
    useGetAuditCyclesQuery,
    useCreateAuditCycleMutation,
    useRecordAuditVerificationMutation,
} = inventoryAuditApiSlice;
