package com.inspectflow.template.dto;

import com.inspectflow.template.model.TemplateSchema;

import java.time.LocalDateTime;

public record TemplateResponse(
        Long id,
        String name,
        String description,
        Integer version,
        TemplateSchema schema,
        LocalDateTime createdAt
) {
}