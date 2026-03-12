import { apiSlice } from './apiSlice';

export const rentalApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createRental: builder.mutation({
            query: (body: { assetUnitId: number; branchId: number; rentalStartDate: string; rentalEndDate: string; monthlyAmount: number }) => ({
                url: '/rentals',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Rental', 'AssetUnit', 'Lifecycle', 'Dashboard'],
        }),
        returnRental: builder.mutation({
            query: ({ id, ...body }: { id: number; inspectionNotes?: string; penaltyAmount: number }) => ({
                url: `/rentals/${id}/return`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Rental', 'AssetUnit', 'Lifecycle', 'Dashboard'],
        }),
        getAllRentals: builder.query({
            query: (status?: string) => ({
                url: '/rentals',
                params: status ? { status } : undefined,
            }),
            providesTags: ['Rental'],
        }),
        getRentalById: builder.query({
            query: (id: number) => `/rentals/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Rental', id }],
        }),
        getExpiringRentals: builder.query({
            query: (days?: number) => ({
                url: '/rentals/expiring',
                params: days ? { days } : undefined,
            }),
            providesTags: ['Rental'],
        }),
        getBranchRentals: builder.query({
            query: (branchId: number) => `/rentals/branch/${branchId}`,
            providesTags: ['Rental'],
        }),
    }),
});

export const {
    useCreateRentalMutation,
    useReturnRentalMutation,
    useGetAllRentalsQuery,
    useGetRentalByIdQuery,
    useGetExpiringRentalsQuery,
    useGetBranchRentalsQuery,
} = rentalApiSlice;
