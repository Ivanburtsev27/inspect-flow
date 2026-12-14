package com.inspectflow.template.validator;

import com.inspectflow.template.model.*;

import org.springframework.stereotype.Component;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.Set;

@Component
public class TemplateValidator {

    public void validate(TemplateSchema schema) {

        if (schema == null
                || schema.fields() == null
                || schema.fields().isEmpty()) {

            throw badRequest(
                    "Template must contain at least one field"
            );
        }

        Set<String> usedKeys = new HashSet<>();

        for (FieldDefinition field : schema.fields()) {

            if (field == null) {
                throw badRequest("Field cannot be null");
            }

            validateField(field);

            if (!usedKeys.add(field.key())) {
                throw badRequest(
                        "Duplicate field key: " + field.key()
                );
            }
        }
    }

    private void validateField(FieldDefinition field) {

        if (field.key() == null
                || !field.key().matches("[a-zA-Z][a-zA-Z0-9_]*")) {

            throw badRequest("Invalid field key");
        }

        if (field.label() == null || field.label().isBlank()) {
            throw badRequest(
                    "Field label cannot be empty: " + field.key()
            );
        }

        if (field.type() == null) {
            throw badRequest(
                    "Field type is required: " + field.key()
            );
        }

        if (field.rule() != null) {
            validateRule(field);
        }
    }

    private void validateRule(FieldDefinition field) {

        ComplianceRule rule = field.rule();

        if (rule.operator() == null) {
            throw badRequest(
                    "Rule operator is required: " + field.key()
            );
        }

        Object value = rule.expectedValue();

        switch (field.type()) {

            case NUMBER -> {
                if (!(value instanceof Number number)) {
                    throw badRequest(
                            "Expected numeric value: " + field.key()
                    );
                }

                if (number instanceof Double d && !Double.isFinite(d)) {
                    throw badRequest(
                            "Expected finite numeric value: " + field.key()
                    );
                }

                if (number instanceof Float f && !Float.isFinite(f)) {
                    throw badRequest(
                            "Expected finite numeric value: " + field.key()
                    );
                }
            }

            case BOOLEAN -> {
                if (!(value instanceof Boolean)
                        || rule.operator() != RuleOperator.EQUALS) {

                    throw badRequest(
                            "Invalid boolean rule: " + field.key()
                    );
                }
            }

            case TEXT -> {
                if (!(value instanceof String)
                        || rule.operator() != RuleOperator.EQUALS) {

                    throw badRequest(
                            "Invalid text rule: " + field.key()
                    );
                }
            }
        }
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }
}