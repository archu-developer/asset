import { apiSlice } from './apiSlice';

export const organizationApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getRegions: builder.query<any[], void>({
            query: () => '/organization/regions',
            providesTags: ['Organization'],
        }),
        getDistricts: builder.query<any[], void>({
            query: () => '/organization/districts',
            providesTags: ['Organization'],
        }),
        getBranches: builder.query<any[], void>({
            query: () => '/organization/branches',
            providesTags: ['Organization'],
        }),
        getDepartments: builder.query<any[], void>({
            query: () => '/organization/departments',
            providesTags: ['Organization'],
        }),
        getCostCenters: builder.query<any[], void>({
            query: () => '/organization/cost-centers',
            providesTags: ['Organization'],
        }),
        getEmployees: builder.query<any[], void>({
            query: () => '/organization/employees',
            providesTags: ['Organization'],
        }),
        getHierarchy: builder.query<any, void>({
            query: () => '/organization/hierarchy',
            providesTags: ['Organization'],
        }),
        createRegion: builder.mutation<any, { name: string }>({
            query: (data) => ({
                url: '/organization/regions',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Organization'],
        }),
        createDistrict: builder.mutation<any, { name: string; regionId?: number }>({
            query: (data) => ({
                url: '/organization/districts',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Organization'],
        }),
        createBranch: builder.mutation<any, {
            name: string;
            code: string;
            location: string;
            districtId: string;
            contactPerson?: string;
            phoneNumber?: string;
            email?: string;
            secondaryContact?: string;
            organizationType?: string;
            notes?: string;
        }>({
            query: (data) => ({
                url: '/organization/branches',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Organization'],
        }),
        updateBranch: builder.mutation<any, { id: number; data: any }>({
            query: ({ id, data }) => ({
                url: `/organization/branches/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Organization'],
        }),
        deleteBranch: builder.mutation<any, number>({
            query: (id) => ({
                url: `/organization/branches/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Organization'],
        }),
        deleteDistrict: builder.mutation<any, number>({
            query: (id) => ({
                url: `/organization/districts/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Organization'],
        }),
        setBranchCredentials: builder.mutation<any, { id: number; loginEmail: string; loginPassword: string }>({
            query: ({ id, loginEmail, loginPassword }) => ({
                url: `/organization/branches/${id}/set-credentials`,
                method: 'POST',
                body: { loginEmail, loginPassword },
            }),
            invalidatesTags: ['Organization'],
        }),
    }),
});

export const {
    useGetRegionsQuery,
    useGetDistrictsQuery,
    useGetBranchesQuery,
    useGetDepartmentsQuery,
    useGetCostCentersQuery,
    useGetEmployeesQuery,
    useGetHierarchyQuery,
    useCreateRegionMutation,
    useCreateDistrictMutation,
    useCreateBranchMutation,
    useUpdateBranchMutation,
    useDeleteBranchMutation,
    useDeleteDistrictMutation,
    useSetBranchCredentialsMutation,
} = organizationApiSlice;
