import { apiSlice } from './apiSlice';

export const financialApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getNetBookValue: builder.query<{ netBookValue: number }, number>({
            query: (assetId) => `/financial/asset/${assetId}/nbv`,
            providesTags: ['Financial'],
        }),
        generateDepreciationSchedule: builder.mutation<any[], number>({
            query: (assetId) => ({
                url: `/financial/asset/${assetId}/depreciation-schedule`,
                method: 'POST',
            }),
            invalidatesTags: ['Financial'],
        }),
        recordDisposal: builder.mutation({
            query: (disposalData) => ({
                url: '/financial/disposal',
                method: 'POST',
                body: disposalData,
            }),
            invalidatesTags: ['Financial', 'Asset'],
        }),
        getPendingDepreciation: builder.query<any[], void>({
            query: () => '/financial/pending-depreciation',
            providesTags: ['Financial'],
        }),
        bookDepreciation: builder.mutation<void, number>({
            query: (id) => ({
                url: `/financial/book-depreciation/${id}`,
                method: 'POST',
            }),
            invalidatesTags: ['Financial'],
        }),
        getFinancialDashboard: builder.query<any, void>({
            query: () => '/financial/dashboard-summary',
            providesTags: ['Financial'],
        }),
    }),
});

export const {
    useGetNetBookValueQuery,
    useGenerateDepreciationScheduleMutation,
    useRecordDisposalMutation,
    useGetPendingDepreciationQuery,
    useBookDepreciationMutation,
    useGetFinancialDashboardQuery,
} = financialApiSlice;
