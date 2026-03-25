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
    }),
});

export const {
    useUploadDocumentMutation,
    useGetMyDocumentsQuery,
    useGetAllDocumentsQuery,
    useGetDocumentByIdQuery,
    useGetDocumentsByEntityQuery,
    useDeleteDocumentMutation,
} = documentApiSlice;
