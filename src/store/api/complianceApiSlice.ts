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
        }),
    }),
});

export const {
    useScheduleAuditMutation,
    useVerifyAssetMutation,
    useGetNonCompliantAssetsQuery,
} = complianceApiSlice;
