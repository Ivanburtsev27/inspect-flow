import { apiRequest } from './client';

import type {
    Company,
    CompanyCreateRequest
} from '../types/company';

export const companyApi = {

    findAll(): Promise<Company[]> {
        return apiRequest<Company[]>('/api/companies');
    },

    findById(id: number): Promise<Company> {
        return apiRequest<Company>(`/api/companies/${id}`);
    },

    create(data: CompanyCreateRequest): Promise<Company> {
        return apiRequest<Company>('/api/companies', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    update(
        id: number,
        data: CompanyCreateRequest
    ): Promise<Company> {
        return apiRequest<Company>(`/api/companies/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    delete(id: number): Promise<void> {
        return apiRequest<void>(`/api/companies/${id}`, {
            method: 'DELETE',
        });
    },
};