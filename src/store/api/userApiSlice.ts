import { apiSlice } from './apiSlice';

export const userApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getRoles: builder.query<any[], void>({
            query: () => '/users/roles',
            providesTags: ['User'],
        }),
        getUsers: builder.query<any[], void>({
            query: () => '/users',
            providesTags: ['User'],
        }),
        getUserById: builder.query<any, number>({
            query: (id) => `/users/${id}`,
            providesTags: ['User'],
        }),
        createUser: builder.mutation({
            query: (data) => ({ url: '/users', method: 'POST', body: data }),
            invalidatesTags: ['User'],
        }),
        updateUser: builder.mutation({
            query: ({ id, ...data }) => ({ url: `/users/${id}`, method: 'PUT', body: data }),
            invalidatesTags: ['User'],
        }),
        deleteUser: builder.mutation({
            query: (id: number) => ({ url: `/users/${id}`, method: 'DELETE' }),
            invalidatesTags: ['User'],
        }),
        resetPassword: builder.mutation({
            query: ({ id, newPassword }: { id: number; newPassword: string }) => ({
                url: `/users/${id}/reset-password`,
                method: 'POST',
                body: { newPassword },
            }),
            invalidatesTags: ['User'],
        }),
        changePassword: builder.mutation({
            query: (data: { currentPassword: string; newPassword: string }) => ({
                url: '/users/change-password',
                method: 'POST',
                body: data,
            }),
        }),
    }),
});

export const {
    useGetRolesQuery,
    useGetUsersQuery,
    useGetUserByIdQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,
    useResetPasswordMutation,
    useChangePasswordMutation,
} = userApiSlice;
