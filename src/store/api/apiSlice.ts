import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    prepareHeaders: (headers) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
    },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
    args,
    api,
    extraOptions
) => {
    let result = await baseQuery(args, api, extraOptions);

    if (result.error && result.error.status === 401) {
        const refreshToken = localStorage.getItem('refreshToken');
        const accessToken = localStorage.getItem('accessToken');

        if (refreshToken && accessToken) {
            const refreshResult = await baseQuery(
                {
                    url: '/auth/refresh',
                    method: 'POST',
                    body: { accessToken, refreshToken },
                },
                api,
                extraOptions
            );

            if (refreshResult.data) {
                const { accessToken: newAccessToken, refreshToken: newRefreshToken } = refreshResult.data as any;
                localStorage.setItem('accessToken', newAccessToken);
                localStorage.setItem('refreshToken', newRefreshToken);

                result = await baseQuery(args, api, extraOptions);
            } else {
                localStorage.clear();
                window.location.href = '/login';
            }
        } else {
            localStorage.clear();
            window.location.href = '/login';
        }
    }
    return result;
};

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['AssetMaster', 'Stock', 'User', 'Procurement', 'Financial', 'Organization', 'ServiceJob', 'Audit', 'Customer', 'Movement', 'Assets', 'AssetRequest', 'Transfer', 'ServiceIntake', 'AssetUnit', 'Lifecycle', 'Rental', 'RentalExtension', 'Emi', 'Notification', 'Dashboard', 'InsuranceExtension', 'Vendor', 'VendorContract', 'VendorContractSchedule', 'Procurement2', 'AMC', 'AMCSchedule', 'Maintenance', 'MaintenanceBilling', 'Depreciation', 'AuditRecord', 'Documents', 'DocumentTypes', 'Technician', 'BranchAudit'],
    endpoints: () => ({}),
});
