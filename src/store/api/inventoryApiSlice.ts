import { apiSlice } from './apiSlice';

export const inventoryApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPartCatalog: builder.query<any[], void>({
            query: () => '/inventory/catalog',
            providesTags: ['AssetMaster', 'Stock'],
        }),
        getBranchStock: builder.query<any[], number>({
            query: (branchId) => `/inventory/stock/${branchId}`,
            providesTags: ['Stock'],
        }),
        getAllStock: builder.query<any[], void>({
            query: () => '/inventory/stock/all',
            providesTags: ['Stock'],
        }),
        getPartById: builder.query<any, number>({
            query: (id) => `/inventory/catalog/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'AssetMaster', id }],
        }),
        getAssetById: builder.query<any, number>({
            query: (id) => `/assets/id/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Assets', id }],
        }),
        createAssetMaster: builder.mutation({
            query: (newPart) => ({
                url: '/inventory/catalog',
                method: 'POST',
                body: newPart,
            }),
            invalidatesTags: ['AssetMaster'],
        }),
        updateAssetMaster: builder.mutation({
            query: ({ id, ...patch }) => ({
                url: `/inventory/catalog/${id}`,
                method: 'PUT',
                body: { id, ...patch },
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'AssetMaster', id }, 'AssetMaster'],
        }),
        deleteAssetMaster: builder.mutation({
            query: (id) => ({
                url: `/inventory/catalog/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['AssetMaster'],
        }),
        getInventoryHistory: builder.query<any[], { assetMasterId: number; branchId?: number }>({
            query: ({ assetMasterId, branchId }) => ({
                url: `/inventory/history/${assetMasterId}`,
                params: { branchId },
            }),
            providesTags: (_result, _error, { assetMasterId }) => [{ type: 'AssetMaster', id: `HISTORY-${assetMasterId}` }],
        }),
        getAssets: builder.query<any[], { locationType?: number; locationId?: number; assetMasterId?: number } | void>({
            query: (params) => ({
                url: '/assets',
                params: {
                    locationType: params?.locationType,
                    locationId: params?.locationId,
                    assetMasterId: params?.assetMasterId
                },
            }),
            providesTags: ['Assets'],
        }),
        transferAssets: builder.mutation({
            query: (transferDto) => ({
                url: '/assets/transfer',
                method: 'POST',
                body: transferDto,
            }),
            invalidatesTags: ['Assets', 'Stock', 'Movement'],
        }),
        updateAsset: builder.mutation({
            query: ({ id, ...patch }) => ({
                url: `/assets/${id}`,
                method: 'PUT',
                body: patch,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'Assets', id }, 'Assets'],
        }),
        getAssetUnits: builder.query<any[], number>({
            query: (assetMasterId) => `/assets/units/${assetMasterId}`,
            providesTags: ['Assets'],
        }),
        getAssetUnitImages: builder.query<any[], { assetMasterId: number; branchId: number }>({
            query: ({ assetMasterId, branchId }) => `/assets/units/${assetMasterId}/images?branchId=${branchId}`,
            providesTags: ['Assets'],
        }),
    }),
});

export const {
    useGetPartCatalogQuery,
    useGetBranchStockQuery,
    useGetAllStockQuery,
    useGetPartByIdQuery,
    useCreateAssetMasterMutation,
    useUpdateAssetMasterMutation,
    useDeleteAssetMasterMutation,
    useGetInventoryHistoryQuery,
    useGetAssetsQuery,
    useGetAssetByIdQuery,
    useTransferAssetsMutation,
    useUpdateAssetMutation,
    useGetAssetUnitsQuery,
    useGetAssetUnitImagesQuery,
} = inventoryApiSlice;
