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
    branchId: number;
    branchName: string;
    customerId: number;
    customerName: string;
    vehicleId: number | null;
    vehicleNumber: string;
    assetId: number | null;
    assetCode: string;
    serialNumber: string;
    warrantyProvider: string | null;
    warrantyEndDate: string | null;
    insuranceProvider: string | null;
    insuranceEndDate: string | null;
    complaint: string;
    failureCategory: string;
    physicalCondition: string;
    diagnosis: string | null;
    workDone: string | null;
    claimType: string;
    inspectionNotes: string | null;
    rootCause: string | null;
    decision: string | null;
    decisionRemarks: string | null;
    decisionDate: string | null;
    replacementAssetId: number | null;
    replacementSerialNumber: string | null;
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

export interface ServiceJobStatusUpdateDto {
    newStatus: number; // Enum value
    remarks?: string;
}

export interface ServiceJobInspectionDto {
    inspectionNotes: string;
    rootCause: string;
    diagnosis?: string;
}

export interface ServiceJobDecisionDto {
    decision: string;
    remarks?: string;
    replacement?: {
        serialNumber: string;
        warrantyProvider?: string;
        warrantyStartDate?: string;
        warrantyEndDate?: string;
        insuranceProvider?: string;
        insurancePolicyNumber?: string;
        insuranceStartDate?: string;
        insuranceEndDate?: string;
    };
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
        updateStatus: builder.mutation<{ message: string }, { id: number; body: ServiceJobStatusUpdateDto }>({
            query: ({ id, body }) => ({
                url: `service-jobs/${id}/status`,
                method: 'POST',
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'ServiceJob', id }],
        }),
        submitInspection: builder.mutation<{ message: string }, { id: number; body: ServiceJobInspectionDto }>({
            query: ({ id, body }) => ({
                url: `service-jobs/${id}/inspection`,
                method: 'POST',
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'ServiceJob', id }],
        }),
        submitDecision: builder.mutation<{ message: string }, { id: number; body: ServiceJobDecisionDto }>({
            query: ({ id, body }) => ({
                url: `service-jobs/${id}/decision`,
                method: 'POST',
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'ServiceJob', id }],
        }),
    }),
});

export const {
    useInitiateIntakeMutation,
    useGetPipelineQuery,
    useGetJobByIdQuery,
    useUpdateStatusMutation,
    useSubmitInspectionMutation,
    useSubmitDecisionMutation
} = serviceJobApi;

