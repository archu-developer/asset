import { apiSlice } from './apiSlice';

export const assetLifecycleApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Asset Units
        getAssetUnits: builder.query({
            query: (params?: { branchId?: number; status?: string; assetMasterId?: number }) => ({
                url: '/asset-lifecycle/units',
                params,
            }),
            providesTags: ['AssetUnit'],
        }),
        getAssetUnitDetail: builder.query({
            query: (id: number) => `/asset-lifecycle/units/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'AssetUnit', id }, 'Lifecycle'],
        }),
        getBranchAssetUnits: builder.query({
            query: (branchId: number) => `/asset-lifecycle/units/branch/${branchId}`,
            providesTags: ['AssetUnit'],
        }),

        // Lifecycle Events
        getLifecycleEvents: builder.query({
            query: (assetUnitId: number) => `/asset-lifecycle/units/${assetUnitId}/events`,
            providesTags: ['Lifecycle'],
        }),

        // Insurance Extension
        extendInsurance: builder.mutation({
            query: ({ id, ...body }: { id: number; newEndDate: string; newPolicyNumber?: string; extensionCost?: number }) => ({
                url: `/asset-lifecycle/units/${id}/extend-insurance`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['AssetUnit', 'Lifecycle', 'Dashboard'],
        }),

        // Dashboard
        getLifecycleDashboard: builder.query({
            query: () => '/asset-lifecycle/dashboard',
            providesTags: ['Dashboard'],
        }),

        // Status update (retire/mark faulty)
        updateAssetUnitStatus: builder.mutation({
            query: ({ id, ...body }: { id: number; status: string; reason: string }) => ({
                url: `/asset-lifecycle/units/${id}/status`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (_r, _e, arg) => [{ type: 'AssetUnit' as const, id: arg.id }, 'AssetUnit', 'Lifecycle'],
        }),

        // Direct Insurance / Warranty Edit (admin only)
        updateAssetUnitInsurance: builder.mutation({
            query: ({ id, ...body }: {
                id: number;
                insuranceProvider?: string | null;
                insurancePolicyNumber?: string | null;
                insuranceStartDate?: string | null;
                insuranceEndDate?: string | null;
                warrantyProvider?: string | null;
                warrantyStartDate?: string | null;
                warrantyEndDate?: string | null;
            }) => ({
                url: `/asset-lifecycle/units/${id}/insurance`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (_r, _e, arg) => [{ type: 'AssetUnit' as const, id: arg.id }, 'AssetUnit'],
        }),

        // Unit Images
        uploadAssetUnitImages: builder.mutation({
            query: ({ assetUnitId, files }: { assetUnitId: number; files: File[] }) => {
                const formData = new FormData();
                files.forEach(f => formData.append('files', f));
                return {
                    url: `/asset-lifecycle/units/${assetUnitId}/images`,
                    method: 'POST',
                    body: formData,
                };
            },
            invalidatesTags: ['AssetUnit', 'Lifecycle'],
        }),
    }),
});

export const {
    useGetAssetUnitsQuery,
    useGetAssetUnitDetailQuery,
    useGetBranchAssetUnitsQuery,
    useGetLifecycleEventsQuery,
    useExtendInsuranceMutation,
    useGetLifecycleDashboardQuery,
    useUpdateAssetUnitStatusMutation,
    useUpdateAssetUnitInsuranceMutation,
    useUploadAssetUnitImagesMutation,
} = assetLifecycleApiSlice;
