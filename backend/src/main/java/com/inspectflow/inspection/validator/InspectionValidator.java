package com.inspectflow.inspection.validator;

import com.inspectflow.template.model.FieldDefinition;
import com.inspectflow.template.model.TemplateSchema;

import org.springframework.stereotype.Component;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Component
public class InspectionValidator {

    public void validate(
            TemplateSchema schema,
            Map<String, Object> answers
    ) {

        if (answers == null) {
            throw badRequest("Answers cannot be null");
        }

        Set<String> allowedKeys = new HashSet<>();

        for (FieldDefinition field : schema.fields()) {

            allowedKeys.add(field.key());

            Object value = answers.get(field.key());

            validateField(field, value);
        }

        for (String answerKey : answers.keySet()) {

            if (!allowedKeys.contains(answerKey)) {

                throw badRequest(
                        "Unknown field: " + answerKey
                );
            }
        }
    }

    private void validateField(
            FieldDefinition field,
            Object value
    ) {

        if (value == null) {

            if (field.required()) {
                throw badRequest(
                        "Required field is missing: "
                                + field.key()
                );
            }

            return;
        }

        switch (field.type()) {

            case TEXT -> {

                if (!(value instanceof String text)) {

                    throw badRequest(
                            "Expected text value: "
                                    + field.key()
                    );
                }

                if (field.required() && text.isBlank()) {

                    throw badRequest(
                            "Required text cannot be empty: "
                                    + field.key()
                    );
                }
            }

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

                if (!(value instanceof Boolean)) {

                    throw badRequest(
                            "Expected boolean value: "
                                    + field.key()
                    );
                }
            }
        }
    }

    private ResponseStatusException badRequest(
            String message
    ) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }
}