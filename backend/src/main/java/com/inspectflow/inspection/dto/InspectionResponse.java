package com.inspectflow.inspection.dto;

import com.inspectflow.inspection.model.*;

import java.time.LocalDateTime;

public record InspectionResponse(

        Long id,
        Long companyId,
        Long templateId,
        Integer templateVersion,

        CompanySnapshot companySnapshot,
        TemplateSnapshot templateSnapshot,

        InspectionAnswers answers,
        InspectionResult result,

        LocalDateTime createdAt

) {
}