import { apiRequest } from './client';

import type {
    InspectionTemplate,
    TemplateCreateRequest
} from '../types/template';

export const templateApi = {

    findAll(): Promise<InspectionTemplate[]> {
        return apiRequest<InspectionTemplate[]>(
            '/api/templates'
        );
    },

    findById(id: number): Promise<InspectionTemplate> {
        return apiRequest<InspectionTemplate>(
            `/api/templates/${id}`
        );
    },

    create(
        data: TemplateCreateRequest
    ): Promise<InspectionTemplate> {

        return apiRequest<InspectionTemplate>(
            '/api/templates',
            {
                method: 'POST',
                body: JSON.stringify(data),
            }
        );
    },

    update(
        id: number,
        data: TemplateCreateRequest
    ): Promise<InspectionTemplate> {

        return apiRequest<InspectionTemplate>(
            `/api/templates/${id}`,
            {
                method: 'PUT',
                body: JSON.stringify(data),
            }
        );
    },
};