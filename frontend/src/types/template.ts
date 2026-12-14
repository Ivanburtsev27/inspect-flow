export type FieldType =
    | 'TEXT'
    | 'NUMBER'
    | 'BOOLEAN';

export type RuleOperator =
    | 'EQUALS'
    | 'GREATER_THAN'
    | 'LESS_THAN'
    | 'GREATER_OR_EQUAL'
    | 'LESS_OR_EQUAL';

export interface ComplianceRule {
    operator: RuleOperator;
    expectedValue: string | number | boolean;
}

export interface FieldDefinition {
    key: string;
    label: string;
    type: FieldType;
    required: boolean;
    rule: ComplianceRule | null;
}

export interface TemplateSchema {
    fields: FieldDefinition[];
}

export interface TemplateCreateRequest {
    name: string;
    description: string | null;
    schema: TemplateSchema;
}

export interface InspectionTemplate
    extends TemplateCreateRequest {

    id: number;
    version: number;
    createdAt: string;
}