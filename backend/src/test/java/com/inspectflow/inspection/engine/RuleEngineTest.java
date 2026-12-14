package com.inspectflow.inspection.engine;

import com.inspectflow.inspection.model.*;
import com.inspectflow.template.model.*;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RuleEngineTest {

    private final RuleEngine ruleEngine =
            new RuleEngine();

    private final TemplateSchema schema =
            new TemplateSchema(
                    List.of(
                            new FieldDefinition(
                                    "extinguisher_count",
                                    "Number of extinguishers",
                                    FieldType.NUMBER,
                                    true,
                                    new ComplianceRule(
                                            RuleOperator.GREATER_OR_EQUAL,
                                            2
                                    )
                            )
                    )
            );

    @Test
    void shouldPassWhenRequirementIsMet() {

        InspectionAnswers result = ruleEngine.evaluate(
                schema,
                Map.of("extinguisher_count", 3)
        );

        assertEquals(
                ComplianceStatus.COMPLIANT,
                result.answers().getFirst().complianceStatus()
        );

        assertEquals(
                InspectionResult.PASSED,
                ruleEngine.calculateResult(schema, result)
        );
    }

    @Test
    void shouldFailWhenRequirementIsNotMet() {

        InspectionAnswers result = ruleEngine.evaluate(
                schema,
                Map.of("extinguisher_count", 1)
        );

        assertEquals(
                ComplianceStatus.NON_COMPLIANT,
                result.answers().getFirst().complianceStatus()
        );

        assertEquals(
                InspectionResult.FAILED,
                ruleEngine.calculateResult(schema, result)
        );
    }

    @Test
    void shouldPassWhenValueEqualsRequiredMinimum() {

        InspectionAnswers result = ruleEngine.evaluate(
                schema,
                Map.of("extinguisher_count", 2.0)
        );

        assertEquals(
                InspectionResult.PASSED,
                ruleEngine.calculateResult(schema, result)
        );
    }
}