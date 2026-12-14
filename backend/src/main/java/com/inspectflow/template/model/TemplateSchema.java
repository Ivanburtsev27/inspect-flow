package com.inspectflow.template.model;

import java.util.List;

public record TemplateSchema(
        List<FieldDefinition> fields
) {
}