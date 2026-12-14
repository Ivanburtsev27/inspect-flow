import type { TemplateSchema } from './template';

export type InspectionResult =
    | 'PASSED'
    | 'FAILED'
    | 'NOT_EVALUATED';

export type ComplianceStatus =
    | 'COMPLIANT'
    | 'NON_COMPLIANT'
    | 'NOT_APPLICABLE'
    | 'NOT_ANSWERED';

export type AnswerValue =
    string | number | boolean | null;

export interface CompanySnapshot {
    name: string;
    address: string;
    businessType: string;
}

export interface TemplateSnapshot {
    name: string;
    description: string | null;
    schema: TemplateSchema;
}

export interface InspectionAnswer {
    fieldKey: string;
    value: AnswerValue;
    complianceStatus: ComplianceStatus;
}

export interface InspectionAnswers {
    answers: InspectionAnswer[];
}

export interface InspectionCreateRequest {
    companyId: number;
    templateId: number;
    templateVersion: number;
    answers: Record<string, AnswerValue>;
}

export interface Inspection {
    id: number;
    companyId: number;
    templateId: number;
    templateVersion: number;

    companySnapshot: CompanySnapshot;
    templateSnapshot: TemplateSnapshot;

    answers: InspectionAnswers;
    result: InspectionResult;
    createdAt: string;
}