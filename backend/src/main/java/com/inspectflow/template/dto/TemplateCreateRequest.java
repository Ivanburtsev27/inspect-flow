package com.inspectflow.template.dto;

import com.inspectflow.template.model.TemplateSchema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TemplateCreateRequest(

        @NotBlank
        @Size(max = 255)
        String name,

        String description,

        @NotNull
        TemplateSchema schema
) {
}