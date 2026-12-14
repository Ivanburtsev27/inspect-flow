package com.inspectflow.report.model;

public record ReportRow(
        String label,
        String actualValue,
        String requirement,
        String status
) {
}