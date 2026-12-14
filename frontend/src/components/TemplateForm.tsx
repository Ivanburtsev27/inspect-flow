import { useState } from 'react';
import type { FormEvent } from 'react';

import type {
    FieldType,
    RuleOperator,
    FieldDefinition,
    TemplateCreateRequest
} from '../types/template';

interface TemplateFormProps {
    initialData?: TemplateCreateRequest;
    onSubmit: (data: TemplateCreateRequest) => Promise<void>;
    onCancel: () => void;
}

interface EditableField {
    id: string;
    key: string;
    label: string;
    type: FieldType;
    required: boolean;
    operator: RuleOperator | 'NONE';
    expectedValue: string;
}

function createEmptyField(): EditableField {
    return {
        id: crypto.randomUUID(),
        key: '',
        label: '',
        type: 'TEXT',
        required: false,
        operator: 'NONE',
        expectedValue: '',
    };
}

export default function TemplateForm({
                                         initialData,
                                         onSubmit,
                                         onCancel,
                                     }: TemplateFormProps) {

    const [name, setName] = useState(initialData?.name ?? '');

    const [description, setDescription] = useState(
        initialData?.description ?? ''
    );

    const [fields, setFields] = useState<EditableField[]>(() => {

        if (!initialData) {
            return [createEmptyField()];
        }

        return initialData.schema.fields.map(field => ({
            id: crypto.randomUUID(),
            key: field.key,
            label: field.label,
            type: field.type,
            required: field.required,
            operator: field.rule?.operator ?? 'NONE',
            expectedValue: String(
                field.rule?.expectedValue ?? ''
            ),
        }));
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function addField() {
        setFields(previous => [
            ...previous,
            createEmptyField(),
        ]);
    }

    function removeField(id: string) {
        setFields(previous =>
            previous.filter(field => field.id !== id)
        );
    }

    function updateField(
        id: string,
        changes: Partial<EditableField>
    ) {
        setFields(previous =>
            previous.map(field =>
                field.id === id
                    ? { ...field, ...changes }
                    : field
            )
        );
    }

    function changeType(id: string, type: FieldType) {

        updateField(id, {
            type,
            operator: 'NONE',
            expectedValue: type === 'BOOLEAN'
                ? 'true'
                : '',
        });
    }

    function buildFields(): FieldDefinition[] {

        if (fields.length === 0) {
            throw new Error(
                'Template must contain at least one field'
            );
        }

        const usedKeys = new Set<string>();

        return fields.map(field => {

            const key = field.key.trim();

            if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)) {
                throw new Error(`Invalid field key: ${key}`);
            }

            if (usedKeys.has(key)) {
                throw new Error(`Duplicate field key: ${key}`);
            }

            usedKeys.add(key);

            if (!field.label.trim()) {
                throw new Error(`Missing label: ${key}`);
            }

            let expectedValue: string | number | boolean =
                field.expectedValue;

            if (field.operator !== 'NONE') {

                if (field.type === 'NUMBER') {

                    if (!field.expectedValue.trim()) {
                        throw new Error(
                            `Expected value is required: ${key}`
                        );
                    }

                    expectedValue = Number(
                        field.expectedValue
                    );

                    if (!Number.isFinite(expectedValue)) {
                        throw new Error(
                            `Invalid numeric value: ${key}`
                        );
                    }
                }

                if (field.type === 'BOOLEAN') {
                    expectedValue =
                        field.expectedValue === 'true';
                }
            }

            return {
                key,
                label: field.label.trim(),
                type: field.type,
                required: field.required,
                rule: field.operator === 'NONE'
                    ? null
                    : {
                        operator: field.operator,
                        expectedValue,
                    },
            };
        });
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setError(null);
        setSaving(true);

        try {

            if (!name.trim()) {
                throw new Error('Template name is required');
            }

            await onSubmit({
                name: name.trim(),
                description: description.trim(),
                schema: {
                    fields: buildFields(),
                },
            });

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to save template'
            );

        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            className="template-form"
            onSubmit={handleSubmit}
        >

            <h2>
                {initialData
                    ? 'Edit template'
                    : 'New template'}
            </h2>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <fieldset disabled={saving}>

                <label>
                    Template name

                    <input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        maxLength={255}
                    />
                </label>

                <label>
                    Description

                    <textarea
                        value={description}
                        onChange={e =>
                            setDescription(e.target.value)
                        }
                        rows={3}
                    />
                </label>

                <h3>Inspection fields</h3>

                {fields.map((field, index) => (

                    <div
                        className="template-field"
                        key={field.id}
                    >

                        <div className="field-header">

                            <strong>Field {index + 1}</strong>

                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={() =>
                                    removeField(field.id)
                                }
                            >
                                Remove
                            </button>

                        </div>

                        <label>
                            Field label

                            <input
                                value={field.label}
                                required
                                onChange={e =>
                                    updateField(field.id, {
                                        label: e.target.value,
                                    })
                                }
                            />
                        </label>

                        <div className="form-grid">

                            <label>
                                Field key

                                <input
                                    value={field.key}
                                    placeholder="extinguisher_count"
                                    required
                                    pattern="[a-zA-Z][a-zA-Z0-9_]*"
                                    onChange={e =>
                                        updateField(field.id, {
                                            key: e.target.value,
                                        })
                                    }
                                />
                            </label>

                            <label>
                                Data type

                                <select
                                    value={field.type}
                                    onChange={e =>
                                        changeType(
                                            field.id,
                                            e.target.value as FieldType
                                        )
                                    }
                                >
                                    <option value="TEXT">
                                        TEXT
                                    </option>
                                    <option value="NUMBER">
                                        NUMBER
                                    </option>
                                    <option value="BOOLEAN">
                                        BOOLEAN
                                    </option>
                                </select>

                            </label>

                        </div>

                        <label className="checkbox-label">

                            <input
                                type="checkbox"
                                checked={field.required}
                                onChange={e =>
                                    updateField(field.id, {
                                        required: e.target.checked,
                                    })
                                }
                            />

                            Required field

                        </label>

                        <label>
                            Compliance rule

                            <select
                                value={field.operator}
                                onChange={e => {

                                    const operator =
                                        e.target.value as
                                            RuleOperator | 'NONE';

                                    updateField(field.id, {
                                        operator,
                                        expectedValue:
                                            field.type === 'BOOLEAN'
                                                ? field.expectedValue || 'true'
                                                : field.expectedValue,
                                    });
                                }}
                            >

                                <option value="NONE">
                                    No rule
                                </option>

                                <option value="EQUALS">
                                    Equals (=)
                                </option>

                                {field.type === 'NUMBER' && (
                                    <>
                                        <option value="GREATER_THAN">
                                            Greater than
                                        </option>

                                        <option value="LESS_THAN">
                                            Less than
                                        </option>

                                        <option value="GREATER_OR_EQUAL">
                                            Greater or equal
                                        </option>

                                        <option value="LESS_OR_EQUAL">
                                            Less or equal
                                        </option>
                                    </>
                                )}

                            </select>
                        </label>

                        {field.operator !== 'NONE' && (

                            <label>

                                Expected value

                                {field.type === 'BOOLEAN' ? (

                                    <select
                                        value={field.expectedValue}
                                        onChange={e =>
                                            updateField(field.id, {
                                                expectedValue:
                                                e.target.value,
                                            })
                                        }
                                    >
                                        <option value="true">
                                            Yes
                                        </option>

                                        <option value="false">
                                            No
                                        </option>
                                    </select>

                                ) : (

                                    <input
                                        type={field.type === 'NUMBER'
                                            ? 'number'
                                            : 'text'}
                                        step="any"
                                        value={field.expectedValue}
                                        required={
                                            field.type === 'NUMBER'
                                        }
                                        onChange={e =>
                                            updateField(field.id, {
                                                expectedValue:
                                                e.target.value,
                                            })
                                        }
                                    />

                                )}

                            </label>

                        )}

                    </div>

                ))}

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={addField}
                >
                    + Add field
                </button>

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
                    {saving ? 'Saving...' : 'Save template'}
                </button>

            </div>

        </form>
    );
}