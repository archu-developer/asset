import { apiSlice } from './apiSlice';

export const inventoryIntelligenceApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        runScanners: builder.mutation<any, void>({
            query: () => ({
                url: '/inventory-intelligence/run-scanners',
                method: 'POST',
            }),
            invalidatesTags: ['Stock'],
        }),
        getInventoryAlerts: builder.query<any[], void>({
            query: () => '/inventory-intelligence/alerts',
            providesTags: ['Stock'],
        }),
        resolveInventoryAlert: builder.mutation<void, number>({
            query: (id) => ({
                url: `/inventory-intelligence/alerts/${id}/resolve`,
                method: 'POST',
            }),
            invalidatesTags: ['Stock'],
        }),
        getInventoryRecommendation: builder.query<{ recommendation: string }, number>({
            query: (partMasterId) => `/inventory-intelligence/recommendation/${partMasterId}`,
        }),
    }),
});

export const {
    useRunScannersMutation,
    useGetInventoryAlertsQuery,
    useResolveInventoryAlertMutation,
    useGetInventoryRecommendationQuery,
} = inventoryIntelligenceApiSlice;
