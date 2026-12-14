package com.inspectflow.inspection.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.Map;

public record InspectionCreateRequest(

        @NotNull
        @Positive
        Long companyId,

        @NotNull
        @Positive
        Long templateId,

        @NotNull
        @Positive
        Integer templateVersion,

        @NotNull
        Map<String, Object> answers

) {
}