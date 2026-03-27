import { apiSlice } from './apiSlice';

export const documentApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        uploadDocument: builder.mutation<any, FormData>({
            query: (formData) => ({
                url: '/documents/upload',
                method: 'POST',
                body: formData,
                formData: true,
            }),
            invalidatesTags: ['Documents'],
        }),
        getMyDocuments: builder.query<any[], void>({
            query: () => '/documents/my',
            providesTags: ['Documents'],
        }),
        getAllDocuments: builder.query<any[], Record<string, any>>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                Object.entries(params).forEach(([key, value]) => {
                    if (value !== undefined && value !== null && value !== '')
                        searchParams.append(key, String(value));
                });
                return `/documents/admin?${searchParams.toString()}`;
            },
            providesTags: ['Documents'],
        }),
        getDocumentById: builder.query<any, number>({
            query: (id) => `/documents/${id}`,
            providesTags: ['Documents'],
        }),
        getDocumentsByEntity: builder.query<any[], { entityType: string; entityId: number }>({
            query: ({ entityType, entityId }) => `/documents/entity/${entityType}/${entityId}`,
            providesTags: ['Documents'],
        }),
        deleteDocument: builder.mutation<any, number>({
            query: (id) => ({
                url: `/documents/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Documents'],
        }),
        getDocumentTypes: builder.query<any[], void>({
            query: () => '/documents/types',
            providesTags: ['DocumentTypes'],
        }),
        createDocumentType: builder.mutation<any, { name: string }>({
            query: (body) => ({
                url: '/documents/types',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['DocumentTypes'],
        }),
        deleteDocumentType: builder.mutation<any, number>({
            query: (id) => ({
                url: `/documents/types/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['DocumentTypes'],
        }),
    }),
});

export const {
    useUploadDocumentMutation,
    useGetMyDocumentsQuery,
    useGetAllDocumentsQuery,
    useGetDocumentByIdQuery,
    useGetDocumentsByEntityQuery,
    useDeleteDocumentMutation,
    useGetDocumentTypesQuery,
    useCreateDocumentTypeMutation,
    useDeleteDocumentTypeMutation,
} = documentApiSlice;
