package com.inspectflow.inspection.model;

import com.inspectflow.template.model.TemplateSchema;

public record TemplateSnapshot(

        String name,
        String description,
        TemplateSchema schema

) {
}