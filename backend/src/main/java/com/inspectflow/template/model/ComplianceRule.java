package com.inspectflow.template.model;

public record ComplianceRule(
        RuleOperator operator,
        Object expectedValue
) {
}