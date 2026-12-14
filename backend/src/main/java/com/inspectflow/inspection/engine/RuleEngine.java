package com.inspectflow.inspection.engine;

import com.inspectflow.inspection.model.*;
import com.inspectflow.template.model.*;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Component
public class RuleEngine {

    public InspectionAnswers evaluate(
            TemplateSchema schema,
            Map<String, Object> answers
    ) {

        List<InspectionAnswer> evaluatedAnswers =
                new ArrayList<>();

        for (FieldDefinition field : schema.fields()) {

            Object value = answers.get(field.key());

            ComplianceStatus status =
                    evaluateField(field, value);

            evaluatedAnswers.add(
                    new InspectionAnswer(
                            field.key(),
                            value,
                            status
                    )
            );
        }

        return new InspectionAnswers(
                evaluatedAnswers
        );
    }

    private ComplianceStatus evaluateField(
            FieldDefinition field,
            Object value
    ) {

        if (value == null) {
            return ComplianceStatus.NOT_ANSWERED;
        }

        ComplianceRule rule = field.rule();

        if (rule == null) {
            return ComplianceStatus.NOT_APPLICABLE;
        }

        boolean compliant = switch (field.type()) {

            case NUMBER -> evaluateNumber(
                    (Number) value,
                    (Number) rule.expectedValue(),
                    rule.operator()
            );

            case BOOLEAN, TEXT -> Objects.equals(
                    value,
                    rule.expectedValue()
            );
        };

        return compliant
                ? ComplianceStatus.COMPLIANT
                : ComplianceStatus.NON_COMPLIANT;
    }

    private boolean evaluateNumber(
            Number actual,
            Number expected,
            RuleOperator operator
    ) {

        BigDecimal actualValue =
                new BigDecimal(actual.toString());

        BigDecimal expectedValue =
                new BigDecimal(expected.toString());

        int comparison =
                actualValue.compareTo(expectedValue);

        return switch (operator) {

            case EQUALS -> comparison == 0;

            case GREATER_THAN -> comparison > 0;

            case LESS_THAN -> comparison < 0;

            case GREATER_OR_EQUAL -> comparison >= 0;

            case LESS_OR_EQUAL -> comparison <= 0;
        };
    }

    public InspectionResult calculateResult(
            TemplateSchema schema,
            InspectionAnswers answers
    ) {

        boolean hasViolation = answers.answers()
                .stream()
                .anyMatch(answer ->
                        answer.complianceStatus()
                                == ComplianceStatus.NON_COMPLIANT
                );

        if (hasViolation) {
            return InspectionResult.FAILED;
        }

        boolean hasUnansweredRule = schema.fields()
                .stream()
                .filter(field -> field.rule() != null)
                .anyMatch(field ->
                        answers.answers()
                                .stream()
                                .anyMatch(answer ->
                                        answer.fieldKey()
                                                .equals(field.key())
                                                && answer.complianceStatus()
                                                == ComplianceStatus.NOT_ANSWERED
                                )
                );

        if (hasUnansweredRule) {
            return InspectionResult.NOT_EVALUATED;
        }

        boolean hasEvaluatedRule = answers.answers()
                .stream()
                .anyMatch(answer ->
                        answer.complianceStatus()
                                == ComplianceStatus.COMPLIANT
                );

        return hasEvaluatedRule
                ? InspectionResult.PASSED
                : InspectionResult.NOT_EVALUATED;
    }
}