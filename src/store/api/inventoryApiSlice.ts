import { apiSlice } from './apiSlice';

export const inventoryApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPartCatalog: builder.query<any[], void>({
            query: () => '/inventory/catalog',
            providesTags: ['PartMaster', 'Stock'],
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
            providesTags: (_result, _error, id) => [{ type: 'PartMaster', id }],
        }),
        getAssetById: builder.query<any, number>({
            query: (id) => `/assets/id/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Assets', id }],
        }),
        createPartMaster: builder.mutation({
            query: (newPart) => ({
                url: '/inventory/catalog',
                method: 'POST',
                body: newPart,
            }),
            invalidatesTags: ['PartMaster'],
        }),
        updatePartMaster: builder.mutation({
            query: ({ id, ...patch }) => ({
                url: `/inventory/catalog/${id}`,
                method: 'PUT',
                body: { id, ...patch },
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'PartMaster', id }, 'PartMaster'],
        }),
        deletePartMaster: builder.mutation({
            query: (id) => ({
                url: `/inventory/catalog/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['PartMaster'],
        }),
        getInventoryHistory: builder.query<any[], { partMasterId: number; branchId?: number }>({
            query: ({ partMasterId, branchId }) => ({
                url: `/inventory/history/${partMasterId}`,
                params: { branchId },
            }),
            providesTags: (_result, _error, { partMasterId }) => [{ type: 'PartMaster', id: `HISTORY-${partMasterId}` }],
        }),
        getAssets: builder.query<any[], { locationType?: number; locationId?: number; partMasterId?: number } | void>({
            query: (params) => ({
                url: '/assets',
                params: {
                    locationType: params?.locationType,
                    locationId: params?.locationId,
                    partMasterId: params?.partMasterId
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
    }),
});

export const {
    useGetPartCatalogQuery,
    useGetBranchStockQuery,
    useGetAllStockQuery,
    useGetPartByIdQuery,
    useCreatePartMasterMutation,
    useUpdatePartMasterMutation,
    useDeletePartMasterMutation,
    useGetInventoryHistoryQuery,
    useGetAssetsQuery,
    useGetAssetByIdQuery,
    useTransferAssetsMutation,
    useUpdateAssetMutation,
} = inventoryApiSlice;
