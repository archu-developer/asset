import { apiSlice } from './apiSlice';

export const intelligenceApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        runScanners: builder.mutation<any, void>({
            query: () => ({
                url: '/intelligence/run-scanners',
                method: 'POST',
            }),
            invalidatesTags: ['Asset'],
        }),
        getAlerts: builder.query<any[], void>({
            query: () => '/intelligence/alerts',
            providesTags: ['Asset'],
        }),
        resolveAlert: builder.mutation<void, number>({
            query: (id) => ({
                url: `/intelligence/alerts/${id}/resolve`,
                method: 'POST',
            }),
            invalidatesTags: ['Asset'],
        }),
        getRecommendation: builder.query<{ recommendation: string }, number>({
            query: (assetId) => `/intelligence/recommendation/${assetId}`,
        }),
    }),
});

export const {
    useRunScannersMutation,
    useGetAlertsQuery,
    useResolveAlertMutation,
    useGetRecommendationQuery,
} = intelligenceApiSlice;
