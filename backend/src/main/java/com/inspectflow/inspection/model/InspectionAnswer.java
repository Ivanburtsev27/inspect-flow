package com.inspectflow.inspection.model;

public record InspectionAnswer(

        String fieldKey,
        Object value,
        ComplianceStatus complianceStatus

) {
}