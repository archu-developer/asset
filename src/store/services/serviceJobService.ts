import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
// import { RootState } from '../store'; // Removed to avoid circular dependency

export interface ServiceJobIntakeDto {
    branchId: number;
    customerId: number;
    vehicleId: number;
    assetId: number;
    complaint: string;
    failureCategory: number; // Enum
    physicalCondition: string;
    vehicleNumberInput?: string;
}

export interface ServiceJobDto {
    id: number;
    protocolNumber: string;
    branchName: string;
    customerName: string;
    vehicleNumber: string;
    assetName: string;
    serialNumber: string;
    complaint: string;
    status: string;
    reportedDate: string;
}

export interface ServiceJobLogDto {
    oldStatus: string;
    newStatus: string;
    remarks: string | null;
    changedDate: string;
}

export interface ServiceJobDetailDto {
    id: number;
    protocolNumber: string;
    branchName: string;
    customerName: string;
    vehicleNumber: string;
    assetCode: string;
    serialNumber: string;
    complaint: string;
    failureCategory: string;
    physicalCondition: string;
    diagnosis: string | null;
    workDone: string | null;
    claimType: string;
    status: string;
    reportedDate: string;
    promisedDate: string | null;
    completedDate: string | null;
    closedDate: string | null;
    laborCharges: number;
    partsTotal: number;
    totalCost: number;
    logs: ServiceJobLogDto[];
}

export const serviceJobApi = createApi({
    reducerPath: 'serviceJobApi',
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL,
        prepareHeaders: (headers, { getState }) => {
            const token = (getState() as any).auth.accessToken;
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    tagTypes: ['ServiceJob'],
    endpoints: (builder) => ({
        initiateIntake: builder.mutation<{ message: string; protocolNumber: string; jobId: number }, ServiceJobIntakeDto>({
            query: (body) => ({
                url: 'service-jobs/intake',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['ServiceJob'],
        }),
        getPipeline: builder.query<ServiceJobDto[], void>({
            query: () => 'service-jobs/pipeline',
            providesTags: ['ServiceJob'],
        }),
        getJobById: builder.query<ServiceJobDetailDto, number>({
            query: (id) => `service-jobs/${id}`,
            providesTags: (result) => result ? [{ type: 'ServiceJob', id: result.id }] : [{ type: 'ServiceJob' }],
        }),
    }),
});

export const { useInitiateIntakeMutation, useGetPipelineQuery, useGetJobByIdQuery } = serviceJobApi;

