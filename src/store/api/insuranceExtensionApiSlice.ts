import { apiSlice } from './apiSlice';

export const insuranceExtensionApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createInsuranceExtension: builder.mutation({
            query: (dto) => ({
                url: '/insurance-extensions',
                method: 'POST',
                body: dto,
            }),
            invalidatesTags: ['InsuranceExtension'],
        }),
        getMyInsuranceExtensions: builder.query<any[], void>({
            query: () => '/insurance-extensions/my',
            providesTags: ['InsuranceExtension'],
        }),
        getAllInsuranceExtensions: builder.query<any[], string | void>({
            query: (status) => ({
                url: '/insurance-extensions',
                params: status ? { status } : {},
            }),
            providesTags: ['InsuranceExtension'],
        }),
        getInsuranceExtensionById: builder.query<any, number>({
            query: (id) => `/insurance-extensions/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'InsuranceExtension', id }],
        }),
        reviewInsuranceExtension: builder.mutation({
            query: ({ id, ...dto }) => ({
                url: `/insurance-extensions/${id}/review`,
                method: 'POST',
                body: dto,
            }),
            invalidatesTags: ['InsuranceExtension', 'AssetUnit', 'Lifecycle'],
        }),
    }),
});

export const {
    useCreateInsuranceExtensionMutation,
    useGetMyInsuranceExtensionsQuery,
    useGetAllInsuranceExtensionsQuery,
    useGetInsuranceExtensionByIdQuery,
    useReviewInsuranceExtensionMutation,
} = insuranceExtensionApiSlice;
