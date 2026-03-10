import { apiSlice } from './apiSlice';

export const inventoryFinancialsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getInventoryValuation: builder.query<{ inventoryValue: number }, number>({
            query: (assetMasterId) => `/inventory-financials/asset/${assetMasterId}/valuation`,
            providesTags: ['Financial'],
        }),
        getPartProfitMargin: builder.query<{ profitMarginPercentage: number }, number>({
            query: (assetMasterId) => `/inventory-financials/asset/${assetMasterId}/margin`,
            providesTags: ['Financial'],
        }),
        recordScrapping: builder.mutation({
            query: (scrappingData) => ({
                url: '/inventory-financials/scrap',
                method: 'POST',
                body: scrappingData,
            }),
            invalidatesTags: ['Financial', 'Stock'],
        }),
        getDailyInventorySales: builder.query<any[], string>({
            query: (date) => `/inventory-financials/daily-sales?date=${date}`,
            providesTags: ['Financial'],
        }),
        getInventoryFinancialDashboard: builder.query<any, void>({
            query: () => '/inventory-financials/dashboard-summary',
            providesTags: ['Financial'],
            keepUnusedDataFor: 0,
        }),
        getInsuranceExpiryAlerts: builder.query<any[], void>({
            query: () => '/inventory-financials/insurance-expiry-alerts',
            providesTags: ['Financial'],
            keepUnusedDataFor: 0,
        }),
    }),
});

export const {
    useGetInventoryValuationQuery,
    useGetPartProfitMarginQuery,
    useRecordScrappingMutation,
    useGetDailyInventorySalesQuery,
    useGetInventoryFinancialDashboardQuery,
    useGetInsuranceExpiryAlertsQuery,
} = inventoryFinancialsApiSlice;
