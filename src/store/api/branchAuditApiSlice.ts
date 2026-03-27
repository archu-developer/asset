import { apiSlice } from './apiSlice';

export const branchAuditApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMyAudits: builder.query<any[], void>({
            query: () => '/branch-audits/my',
            providesTags: ['BranchAudit'],
        }),
        getAuditById: builder.query<any, number>({
            query: (id) => `/branch-audits/${id}`,
            providesTags: ['BranchAudit'],
        }),
        createAudit: builder.mutation({
            query: (data) => ({ url: '/branch-audits', method: 'POST', body: data }),
            invalidatesTags: ['BranchAudit'],
        }),
        submitAudit: builder.mutation({
            query: (id: number) => ({ url: `/branch-audits/${id}/submit`, method: 'POST' }),
            invalidatesTags: ['BranchAudit'],
        }),
        getAllAudits: builder.query<any[], { status?: string; branchId?: number } | void>({
            query: (params) => ({ url: '/branch-audits', params: params || {} }),
            providesTags: ['BranchAudit'],
        }),
        reviewAudit: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/branch-audits/${id}/review`, method: 'POST', body: data }),
            invalidatesTags: ['BranchAudit'],
        }),
    }),
});

export const {
    useGetMyAuditsQuery, useGetAuditByIdQuery, useCreateAuditMutation,
    useSubmitAuditMutation, useGetAllAuditsQuery, useReviewAuditMutation,
} = branchAuditApiSlice;
