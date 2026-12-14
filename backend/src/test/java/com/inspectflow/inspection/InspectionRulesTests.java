package com.inspectflow.inspection;

import com.inspectflow.inspection.engine.RuleEngine;
import com.inspectflow.inspection.model.ComplianceStatus;
import com.inspectflow.inspection.model.InspectionResult;
import com.inspectflow.inspection.validator.InspectionValidator;
import com.inspectflow.template.model.*;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class InspectionRulesTests {

    private final InspectionValidator validator = new InspectionValidator();
    private final RuleEngine engine = new RuleEngine();

    @Test
    void comparesNumbersAcrossNumericTypesAndAtBoundaries() {
        for (RuleOperator operator : RuleOperator.values()) {
            TemplateSchema schema = schema(FieldType.NUMBER, true,
                    new ComplianceRule(operator, 10));

            for (int value : List.of(9, 10, 11)) {
                boolean expected = switch (operator) {
                    case EQUALS -> value == 10;
                    case GREATER_THAN -> value > 10;
                    case LESS_THAN -> value < 10;
                    case GREATER_OR_EQUAL -> value >= 10;
                    case LESS_OR_EQUAL -> value <= 10;
                };
                var answers = engine.evaluate(schema,
                        Map.of("field", new BigDecimal(value + ".00")));

                assertEquals(expected ? ComplianceStatus.COMPLIANT : ComplianceStatus.NON_COMPLIANT,
                        answers.answers().getFirst().complianceStatus(), operator + ": " + value);
                assertEquals(
                        expected
                                ? InspectionResult.PASSED
                                : InspectionResult.FAILED,
                        engine.calculateResult(schema, answers)
                );
            }
        }
    }

    @Test
    void evaluatesTextAndBooleanEquality() {
        for (Object expected : List.of("ready", true)) {
            FieldType type = expected instanceof String ? FieldType.TEXT : FieldType.BOOLEAN;
            TemplateSchema schema = schema(type, true,
                    new ComplianceRule(RuleOperator.EQUALS, expected));
            var matching = engine.evaluate(schema, Map.of("field", expected));
            var different = engine.evaluate(schema,
                    Map.of("field", expected instanceof String ? "other" : false));

            assertEquals(InspectionResult.PASSED, engine.calculateResult(schema, matching));
            assertEquals(InspectionResult.FAILED, engine.calculateResult(schema, different));
        }
    }

    @Test
    void distinguishesMissingAnswersFromFieldsWithoutRules() {
        TemplateSchema schema = schema(FieldType.TEXT, false, null);
        var missing = engine.evaluate(schema, Map.of());
        var answered = engine.evaluate(schema, Map.of("field", "comment"));

        assertEquals(ComplianceStatus.NOT_ANSWERED, missing.answers().getFirst().complianceStatus());
        assertEquals(ComplianceStatus.NOT_APPLICABLE, answered.answers().getFirst().complianceStatus());
        assertEquals(InspectionResult.NOT_EVALUATED, engine.calculateResult(schema, missing));
        assertEquals(InspectionResult.NOT_EVALUATED, engine.calculateResult(schema, answered));
    }

    @Test
    void rejectsMissingRequiredAnswersUnknownKeysAndWrongTypes() {
        TemplateSchema required = schema(FieldType.TEXT, true, null);
        assertBadRequest(required, Map.of());
        assertBadRequest(required, Map.of("field", " "));
        assertBadRequest(required, Map.of("field", "ok", "unknown", true));
        assertBadRequest(required, null);
        assertBadRequest(schema(FieldType.BOOLEAN, false, null), Map.of("field", "true"));

        TemplateSchema numeric = schema(FieldType.NUMBER, false, null);
        for (Object invalid : List.of("10", " ", true, Double.NaN, Double.POSITIVE_INFINITY)) {
            assertBadRequest(numeric, Map.of("field", invalid));
        }
    }

    @Test
    void failedAnswerTakesPrecedenceOverPassedAnswer() {
        TemplateSchema schema = new TemplateSchema(List.of(
                new FieldDefinition("first", "First", FieldType.BOOLEAN, true,
                        new ComplianceRule(RuleOperator.EQUALS, true)),
                new FieldDefinition("second", "Second", FieldType.BOOLEAN, true,
                        new ComplianceRule(RuleOperator.EQUALS, true))
        ));

        var answers = engine.evaluate(schema, Map.of("first", true, "second", false));

        assertEquals(InspectionResult.FAILED, engine.calculateResult(schema, answers));
    }

    private void assertBadRequest(TemplateSchema schema, Map<String, Object> answers) {
        var exception = assertThrows(ResponseStatusException.class,
                () -> validator.validate(schema, answers));
        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }

    private TemplateSchema schema(FieldType type, boolean required, ComplianceRule rule) {
        return new TemplateSchema(List.of(new FieldDefinition("field", "Field", type, required, rule)));
    }
}
