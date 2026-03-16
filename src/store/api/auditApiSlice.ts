import { apiSlice } from './apiSlice';

export const auditApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAuditRecords: builder.query({
            query: (params?: { assetUnitId?: number; conditionStatus?: string }) => ({ url: '/audit', params }),
            providesTags: ['AuditRecord'],
        }),
        createAuditRecord: builder.mutation({
            query: (body) => ({ url: '/audit', method: 'POST', body }),
            invalidatesTags: ['AuditRecord'],
        }),
    }),
});

export const {
    useGetAuditRecordsQuery,
    useCreateAuditRecordMutation,
} = auditApiSlice;
