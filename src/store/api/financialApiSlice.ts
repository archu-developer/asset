import { apiSlice } from './apiSlice';

export const financialApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getFinancialDashboard: builder.query<any, void>({
            query: () => '/financial/dashboard',
            providesTags: ['Financial'],
        }),
        getAssetValuation: builder.query<any, number>({
            query: (id) => `/financial/valuation/${id}`,
            providesTags: ['Financial'],
        }),
        getDepreciationReport: builder.query<any[], void>({
            query: () => '/financial/depreciation-report',
            providesTags: ['Financial'],
        }),
    }),
});

export const {
    useGetFinancialDashboardQuery,
    useGetAssetValuationQuery,
    useGetDepreciationReportQuery,
} = financialApiSlice;
