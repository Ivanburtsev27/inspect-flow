import { useState } from 'react';
import type { FormEvent } from 'react';

import type {
    InspectionTemplate,
    ComplianceRule
} from '../types/template';

import type {
    AnswerValue
} from '../types/inspection';

interface DynamicFormProps {
    template: InspectionTemplate;
    onSubmit: (
        answers: Record<string, AnswerValue>
    ) => Promise<void>;
    onCancel: () => void;
}

function formatRule(
    rule: ComplianceRule | null
): string {

    if (!rule) {
        return 'No compliance rule';
    }

    const operators = {
        EQUALS: '=',
        GREATER_THAN: '>',
        LESS_THAN: '<',
        GREATER_OR_EQUAL: '≥',
        LESS_OR_EQUAL: '≤',
    };

    const value =
        typeof rule.expectedValue === 'boolean'
            ? rule.expectedValue ? 'Yes' : 'No'
            : String(rule.expectedValue);

    return `${operators[rule.operator]} ${value}`;
}

export default function DynamicForm({
                                        template,
                                        onSubmit,
                                        onCancel,
                                    }: DynamicFormProps) {

    const [values, setValues] =
        useState<Record<string, string>>({});

    const [saving, setSaving] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    function updateValue(
        key: string,
        value: string
    ) {

        setValues(previous => ({
            ...previous,
            [key]: value,
        }));
    }

    function buildAnswers():
        Record<string, AnswerValue> {

        const answers: Record<string, AnswerValue> = {};

        for (const field of template.schema.fields) {

            const value = values[field.key] ?? '';

            if (!value.trim()) {

                if (field.required) {
                    throw new Error(
                        `Required field: ${field.label}`
                    );
                }

                answers[field.key] = null;
                continue;
            }

            switch (field.type) {

                case 'TEXT':

                    answers[field.key] = value;
                    break;

                case 'NUMBER': {

                    const number = Number(value);

                    if (!Number.isFinite(number)) {
                        throw new Error(
                            `Invalid number: ${field.label}`
                        );
                    }

                    answers[field.key] = number;
                    break;
                }

                case 'BOOLEAN':

                    answers[field.key] =
                        value === 'true';

                    break;
            }
        }

        return answers;
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setError(null);
        setSaving(true);

        try {

            const answers = buildAnswers();

            await onSubmit(answers);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to save inspection'
            );

        } finally {
            setSaving(false);
        }
    }

    return (

        <form
            className="inspection-form"
            onSubmit={handleSubmit}
        >

            <h2>{template.name}</h2>

            <p className="muted-text">
                Template version: {template.version}
            </p>

            <p>{template.description}</p>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <fieldset disabled={saving}>

                {template.schema.fields.map(field => (

                    <div
                        className="inspection-field"
                        key={field.key}
                    >

                        <label htmlFor={`answer-${field.key}`}>

                            {field.label}

                            {field.required && (
                                <span className="required-mark">
                                    {' *'}
                                </span>
                            )}

                        </label>

                        {field.rule && (
                            <p className="muted-text">
                                Requirement: {formatRule(field.rule)}
                            </p>
                        )}

                        {field.type === 'TEXT' && (

                            <textarea
                                id={`answer-${field.key}`}
                                rows={3}
                                required={field.required}
                                value={values[field.key] ?? ''}
                                onChange={e =>
                                    updateValue(
                                        field.key,
                                        e.target.value
                                    )
                                }
                            />

                        )}

                        {field.type === 'NUMBER' && (

                            <input
                                id={`answer-${field.key}`}
                                type="number"
                                step="any"
                                required={field.required}
                                value={values[field.key] ?? ''}
                                onChange={e =>
                                    updateValue(
                                        field.key,
                                        e.target.value
                                    )
                                }
                            />

                        )}

                        {field.type === 'BOOLEAN' && (

                            <select
                                id={`answer-${field.key}`}
                                required={field.required}
                                value={values[field.key] ?? ''}
                                onChange={e =>
                                    updateValue(
                                        field.key,
                                        e.target.value
                                    )
                                }
                            >

                                <option value="">
                                    Select answer
                                </option>

                                <option value="true">
                                    Yes
                                </option>

                                <option value="false">
                                    No
                                </option>

                            </select>

                        )}

                    </div>

                ))}

            </fieldset>

            <div className="form-actions">

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onCancel}
                    disabled={saving}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                >
                    {saving
                        ? 'Saving...'
                        : 'Complete inspection'}
                </button>

            </div>

        </form>

    );
}