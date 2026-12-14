import { useEffect, useState } from 'react';

import { templateApi } from '../api/templateApi';
import TemplateForm from '../components/TemplateForm';

import type {
    InspectionTemplate,
    TemplateCreateRequest
} from '../types/template';

export default function TemplatesPage() {

    const [templates, setTemplates] =
        useState<InspectionTemplate[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);

    const [editingTemplate, setEditingTemplate] =
        useState<InspectionTemplate | null>(null);

    useEffect(() => {

        templateApi.findAll()
            .then(setTemplates)
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    function openCreateForm() {
        setEditingTemplate(null);
        setShowForm(true);
    }

    function openEditForm(template: InspectionTemplate) {
        setEditingTemplate(template);
        setShowForm(true);
    }

    function closeForm() {
        setEditingTemplate(null);
        setShowForm(false);
    }

    async function handleSave(data: TemplateCreateRequest) {

        if (editingTemplate) {

            const updated = await templateApi.update(
                editingTemplate.id,
                data
            );

            setTemplates(previous =>
                previous.map(template =>
                    template.id === updated.id
                        ? updated
                        : template
                )
            );

        } else {

            const created = await templateApi.create(data);

            setTemplates(previous => [
                ...previous,
                created,
            ]);
        }

        closeForm();
    }

    const filteredTemplates = templates.filter(template =>
        template.name.toLowerCase().includes(
            search.trim().toLowerCase()
        )
    );

    return (
        <div>

            <h1>Templates</h1>

            <p className="page-description">
                Create and manage inspection templates.
            </p>

            {error && (
                <div className="error-message">{error}</div>
            )}

            <div className="page-toolbar">

                <input
                    className="search-input"
                    placeholder="Search templates..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <button
                    className="btn btn-primary"
                    onClick={openCreateForm}
                    disabled={loading || showForm}
                >
                    + Add template
                </button>

            </div>

            {showForm && (

                <TemplateForm
                    key={editingTemplate?.id ?? 'new'}
                    initialData={editingTemplate ?? undefined}
                    onSubmit={handleSave}
                    onCancel={closeForm}
                />

            )}

            {loading ? (

                <p>Loading templates...</p>

            ) : (

                <div className="table-container">

                    <table>

                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Version</th>
                            <th>Fields</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>

                        {filteredTemplates.map(template => (

                            <tr key={template.id}>

                                <td>{template.id}</td>

                                <td>
                                    <strong>
                                        {template.name}
                                    </strong>

                                    <div className="muted-text">
                                        {template.description}
                                    </div>
                                </td>

                                <td>
                                    v{template.version}
                                </td>

                                <td>
                                    {template.schema.fields.length}
                                </td>

                                <td>

                                    <button
                                        className="btn btn-secondary"
                                        disabled={showForm}
                                        onClick={() =>
                                            openEditForm(template)
                                        }
                                    >
                                        Edit
                                    </button>

                                </td>

                            </tr>

                        ))}

                        {filteredTemplates.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    No templates found.
                                </td>
                            </tr>
                        )}

                        </tbody>

                    </table>

                </div>

            )}

            <p className="page-description">
                Showing {filteredTemplates.length} of {templates.length} templates
            </p>

        </div>
    );
}