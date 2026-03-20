import { apiSlice } from './apiSlice';

export const rentalApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createRental: builder.mutation({
            query: (body: { assetUnitId: number; vendorId: number; rentalStartDate: string; rentalEndDate: string; monthlyAmount: number }) => ({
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
        requestReturnRental: builder.mutation({
            query: ({ id, ...body }: { id: number; returnRequestNotes?: string }) => ({
                url: `/rentals/${id}/request-return`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Rental'],
        }),
        uploadReturnImages: builder.mutation({
            query: ({ id, files }: { id: number; files: File[] }) => {
                const formData = new FormData();
                files.forEach(f => formData.append('files', f));
                return { url: `/rentals/${id}/return-images`, method: 'POST', body: formData };
            },
            invalidatesTags: ['Rental'],
        }),
        requestRentalExtension: builder.mutation({
            query: ({ id, ...body }: { id: number; requestedNewEndDate: string; extensionAmount: number; notes?: string }) => ({
                url: `/rentals/${id}/request-extension`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Rental', 'RentalExtension'],
        }),
        approveRentalExtension: builder.mutation({
            query: ({ id, ...body }: { id: number; decision: string; reviewRemarks?: string }) => ({
                url: `/rentals/extensions/${id}/approve`,
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Rental', 'RentalExtension', 'Dashboard'],
        }),
        getRentalExtensions: builder.query({
            query: (status?: string) => ({
                url: '/rentals/extensions',
                params: status ? { status } : undefined,
            }),
            providesTags: ['RentalExtension'],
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
    useRequestReturnRentalMutation,
    useUploadReturnImagesMutation,
    useRequestRentalExtensionMutation,
    useApproveRentalExtensionMutation,
    useGetRentalExtensionsQuery,
} = rentalApiSlice;
