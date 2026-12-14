package com.inspectflow.template.model;

public record FieldDefinition(
        String key,
        String label,
        FieldType type,
        boolean required,
        ComplianceRule rule
) {
}