import { apiSlice } from './apiSlice';

export const inventoryApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPartCatalog: builder.query<any[], void>({
            query: () => '/inventory/catalog',
            providesTags: ['PartMaster'],
        }),
        getBranchStock: builder.query<any[], number>({
            query: (branchId) => `/inventory/stock/${branchId}`,
            providesTags: ['Stock'],
        }),
        getAllStock: builder.query<any[], void>({
            query: () => '/inventory/stock/all',
            providesTags: ['Stock'],
        }),
        createPartMaster: builder.mutation({
            query: (newPart) => ({
                url: '/inventory/catalog',
                method: 'POST',
                body: newPart,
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
    }),
});

export const {
    useGetPartCatalogQuery,
    useGetBranchStockQuery,
    useGetAllStockQuery,
    useCreatePartMasterMutation,
    useGetInventoryHistoryQuery,
} = inventoryApiSlice;
