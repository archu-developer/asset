import { apiSlice } from './apiSlice';

export const serviceIntakeApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Branch user endpoints
        getMyIntakes: builder.query<any[], void>({
            query: () => '/service-intakes/my',
            providesTags: ['ServiceIntake'],
        }),
        createIntake: builder.mutation({
            query: (data) => ({ url: '/service-intakes', method: 'POST', body: data }),
            invalidatesTags: ['ServiceIntake'],
        }),
        updateIntake: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/service-intakes/${id}`, method: 'PUT', body: data }),
            invalidatesTags: ['ServiceIntake'],
        }),
        submitIntake: builder.mutation({
            query: (id: number) => ({ url: `/service-intakes/${id}/submit`, method: 'POST' }),
            invalidatesTags: ['ServiceIntake'],
        }),
        cancelIntake: builder.mutation({
            query: (id: number) => ({ url: `/service-intakes/${id}/cancel`, method: 'POST' }),
            invalidatesTags: ['ServiceIntake'],
        }),
        getIntakeById: builder.query<any, number>({
            query: (id) => `/service-intakes/${id}`,
            providesTags: ['ServiceIntake'],
        }),

        // Admin endpoints
        getAllIntakes: builder.query<any[], { status?: string; branchId?: number } | void>({
            query: (params) => ({ url: '/service-intakes', params: params || {} }),
            providesTags: ['ServiceIntake'],
        }),
        reviewIntake: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/service-intakes/${id}/review`, method: 'POST', body: data }),
            invalidatesTags: ['ServiceIntake'],
        }),
        replaceIntake: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/service-intakes/${id}/replace`, method: 'POST', body: data }),
            invalidatesTags: ['ServiceIntake', 'Stock'],
        }),
        getReplacedAssets: builder.query<any[], void>({
            query: () => '/service-intakes/replaced-assets',
            providesTags: ['ServiceIntake'],
        }),
        // Repair & Return workflow
        updateRepairStatus: builder.mutation({
            query: ({ intakeId, ...data }) => ({ url: `/service-intakes/${intakeId}/repair-status`, method: 'POST', body: data }),
            invalidatesTags: ['ServiceIntake'],
        }),
        // On-Site Repair workflow
        assignTechnician: builder.mutation({
            query: ({ intakeId, ...data }) => ({ url: `/service-intakes/${intakeId}/assign-technician`, method: 'POST', body: data }),
            invalidatesTags: ['ServiceIntake'],
        }),
        updateOnSiteRepair: builder.mutation({
            query: ({ intakeId, ...data }) => ({ url: `/service-intakes/${intakeId}/onsite-repair`, method: 'POST', body: data }),
            invalidatesTags: ['ServiceIntake'],
        }),
        // Technician CRUD
        getTechnicians: builder.query<any[], void>({
            query: () => '/service-intakes/technicians',
            providesTags: ['Technician'],
        }),
        createTechnician: builder.mutation({
            query: (data) => ({ url: '/service-intakes/technicians', method: 'POST', body: data }),
            invalidatesTags: ['Technician'],
        }),
        updateTechnician: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/service-intakes/technicians/${id}`, method: 'PUT', body: data }),
            invalidatesTags: ['Technician'],
        }),
        deleteTechnician: builder.mutation({
            query: (id: number) => ({ url: `/service-intakes/technicians/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Technician'],
        }),
    }),
});

export const {
    useGetMyIntakesQuery,
    useCreateIntakeMutation,
    useUpdateIntakeMutation,
    useSubmitIntakeMutation,
    useCancelIntakeMutation,
    useGetIntakeByIdQuery,
    useGetAllIntakesQuery,
    useReviewIntakeMutation,
    useReplaceIntakeMutation,
    useGetReplacedAssetsQuery,
    useUpdateRepairStatusMutation,
    useAssignTechnicianMutation,
    useUpdateOnSiteRepairMutation,
    useGetTechniciansQuery,
    useCreateTechnicianMutation,
    useUpdateTechnicianMutation,
    useDeleteTechnicianMutation,
} = serviceIntakeApiSlice;
