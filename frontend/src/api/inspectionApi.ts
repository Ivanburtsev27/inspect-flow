import { apiRequest } from './client';

import type {
    Inspection,
    InspectionCreateRequest
} from '../types/inspection';

export const inspectionApi = {

    findAll(): Promise<Inspection[]> {
        return apiRequest<Inspection[]>(
            '/api/inspections'
        );
    },

    findById(id: number): Promise<Inspection> {
        return apiRequest<Inspection>(
            `/api/inspections/${id}`
        );
    },

    findByCompanyId(
        companyId: number
    ): Promise<Inspection[]> {

        return apiRequest<Inspection[]>(
            `/api/inspections/company/${companyId}`
        );
    },

    create(
        data: InspectionCreateRequest
    ): Promise<Inspection> {

        return apiRequest<Inspection>(
            '/api/inspections',
            {
                method: 'POST',
                body: JSON.stringify(data),
            }
        );
    },

    reportUrl(id: number): string {
        return `/api/inspections/${id}/report`;
    },
};