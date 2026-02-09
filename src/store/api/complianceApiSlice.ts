import { apiSlice } from './apiSlice';

export const complianceApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        scheduleAudit: builder.mutation({
            query: (auditData) => ({
                url: '/compliance/schedule',
                method: 'POST',
                body: auditData,
            }),
            invalidatesTags: ['Asset'],
        }),
        verifyAsset: builder.mutation({
            query: (verificationData) => ({
                url: '/compliance/verify',
                method: 'POST',
                body: verificationData,
            }),
            invalidatesTags: ['Asset'],
        }),
        getNonCompliantAssets: builder.query<any[], void>({
            query: () => '/compliance/non-compliant',
            providesTags: ['Asset'],
        }),
        getAuditCycles: builder.query<any[], void>({
            query: () => '/compliance/cycles',
            providesTags: ['Compliance'],
        }),
        createAuditCycle: builder.mutation({
            query: (cycle) => ({
                url: '/compliance/cycles',
                method: 'POST',
                body: cycle,
            }),
            invalidatesTags: ['Compliance'],
        }),
        recordAuditVerification: builder.mutation({
            query: (verification) => ({
                url: '/compliance/verifications',
                method: 'POST',
                body: verification,
            }),
            invalidatesTags: ['Compliance', 'Asset'],
        }),
    }),
});

export const {
    useScheduleAuditMutation,
    useVerifyAssetMutation,
    useGetNonCompliantAssetsQuery,
    useGetAuditCyclesQuery,
    useCreateAuditCycleMutation,
    useRecordAuditVerificationMutation,
} = complianceApiSlice;
