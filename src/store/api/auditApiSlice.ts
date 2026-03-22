import { apiSlice } from './apiSlice';

export const auditApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAuditRecords: builder.query({
            query: (params?: { assetUnitId?: number; conditionStatus?: string }) => ({ url: '/audit', params }),
            providesTags: ['AuditRecord'],
        }),
        getAuditRecord: builder.query({
            query: (id: number) => `/audit/${id}`,
            providesTags: (_r, _e, id) => [{ type: 'AuditRecord' as const, id }],
        }),
        createAuditRecord: builder.mutation({
            query: (body) => ({ url: '/audit', method: 'POST', body }),
            invalidatesTags: ['AuditRecord'],
        }),
        updateAuditRecord: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/audit/${id}`, method: 'PUT', body }),
            invalidatesTags: ['AuditRecord'],
        }),
        deleteAuditRecord: builder.mutation({
            query: (id: number) => ({ url: `/audit/${id}`, method: 'DELETE' }),
            invalidatesTags: ['AuditRecord'],
        }),
    }),
});

export const {
    useGetAuditRecordsQuery,
    useGetAuditRecordQuery,
    useCreateAuditRecordMutation,
    useUpdateAuditRecordMutation,
    useDeleteAuditRecordMutation,
} = auditApiSlice;
