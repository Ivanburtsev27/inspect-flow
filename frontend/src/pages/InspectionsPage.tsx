import { useEffect, useState } from 'react';

import { companyApi } from '../api/companyApi';
import { templateApi } from '../api/templateApi';
import { inspectionApi } from '../api/inspectionApi';

import DynamicForm from '../components/DynamicForm';
import InspectionDetails from '../components/InspectionDetails';

import type { Company } from '../types/company';

import type {
    InspectionTemplate
} from '../types/template';

import type {
    Inspection,
    AnswerValue
} from '../types/inspection';

export default function InspectionsPage() {

    const [companies, setCompanies] =
        useState<Company[]>([]);

    const [templates, setTemplates] =
        useState<InspectionTemplate[]>([]);

    const [inspections, setInspections] =
        useState<Inspection[]>([]);

    const [companyId, setCompanyId] = useState('');
    const [templateId, setTemplateId] = useState('');

    const [activeTemplate, setActiveTemplate] =
        useState<InspectionTemplate | null>(null);

    const [selectedInspection, setSelectedInspection] =
        useState<Inspection | null>(null);

    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {

        Promise.all([
            companyApi.findAll(),
            templateApi.findAll(),
            inspectionApi.findAll(),
        ])
            .then(([companyData, templateData, inspectionData]) => {

                setCompanies(companyData);
                setTemplates(templateData);
                setInspections(inspectionData);

            })
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    async function startInspection() {

        if (!companyId || !templateId) {
            return;
        }

        setError(null);
        setStarting(true);

        try {

            const template = await templateApi.findById(
                Number(templateId)
            );

            setActiveTemplate(template);
            setSelectedInspection(null);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to load template'
            );

        } finally {
            setStarting(false);
        }
    }

    async function handleSubmit(
        answers: Record<string, AnswerValue>
    ) {

        if (!activeTemplate) {
            return;
        }

        const created = await inspectionApi.create({
            companyId: Number(companyId),
            templateId: activeTemplate.id,
            templateVersion: activeTemplate.version,
            answers,
        });

        setInspections(previous => [
            created,
            ...previous,
        ]);

        setActiveTemplate(null);
        setSelectedInspection(created);
    }

    function cancelInspection() {
        setActiveTemplate(null);
    }

    if (loading) {
        return <p>Loading inspections...</p>;
    }

    return (

        <div>

            <h1>Inspections</h1>

            <p className="page-description">
                Perform inspections and review results.
            </p>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="panel inspection-setup">

                <h2>New inspection</h2>

                <div className="form-grid">

                    <label>

                        Company

                        <select
                            value={companyId}
                            disabled={activeTemplate !== null || starting}
                            onChange={e =>
                                setCompanyId(e.target.value)
                            }
                        >

                            <option value="">
                                Select company
                            </option>

                            {companies.map(company => (

                                <option
                                    key={company.id}
                                    value={company.id}
                                >
                                    {company.name}
                                </option>

                            ))}

                        </select>

                    </label>

                    <label>

                        Inspection template

                        <select
                            value={templateId}
                            disabled={activeTemplate !== null || starting}
                            onChange={e =>
                                setTemplateId(e.target.value)
                            }
                        >

                            <option value="">
                                Select template
                            </option>

                            {templates.map(template => (

                                <option
                                    key={template.id}
                                    value={template.id}
                                >
                                    {template.name} (v{template.version})
                                </option>

                            ))}

                        </select>

                    </label>

                </div>

                <button
                    className="btn btn-primary"
                    onClick={startInspection}
                    disabled={
                        !companyId ||
                        !templateId ||
                        activeTemplate !== null ||
                        starting
                    }
                >
                    {starting
                        ? 'Loading template...'
                        : 'Start inspection'}
                </button>

            </div>

            {activeTemplate && (

                <DynamicForm
                    key={`${activeTemplate.id}-${activeTemplate.version}`}
                    template={activeTemplate}
                    onSubmit={handleSubmit}
                    onCancel={cancelInspection}
                />

            )}

            {selectedInspection && (

                <InspectionDetails
                    inspection={selectedInspection}
                    onClose={() =>
                        setSelectedInspection(null)
                    }
                />

            )}

            <h2>Inspection history</h2>

            <div className="table-container">

                <table>

                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Company</th>
                        <th>Template</th>
                        <th>Result</th>
                        <th>Actions</th>
                    </tr>
                    </thead>

                    <tbody>

                    {inspections.map(inspection => (

                        <tr key={inspection.id}>

                            <td>{inspection.id}</td>

                            <td>
                                {inspection.companySnapshot.name}
                            </td>

                            <td>
                                {inspection.templateSnapshot.name}

                                <div className="muted-text">
                                    Version {inspection.templateVersion}
                                </div>
                            </td>

                            <td
                                className={`status-${inspection.result}`}
                            >
                                {inspection.result.replaceAll('_', ' ')}
                            </td>

                            <td>

                                <div className="table-actions">

                                    <button
                                        className="btn btn-secondary"
                                        disabled={activeTemplate !== null || starting}
                                        onClick={() =>
                                            setSelectedInspection(inspection)
                                        }
                                    >
                                        View
                                    </button>

                                    <a
                                        className="btn btn-primary"
                                        href={inspectionApi.reportUrl(
                                            inspection.id
                                        )}
                                    >
                                        PDF
                                    </a>

                                </div>

                            </td>

                        </tr>

                    ))}

                    {inspections.length === 0 && (
                        <tr>
                            <td colSpan={5}>
                                No inspections found.
                            </td>
                        </tr>
                    )}

                    </tbody>

                </table>

            </div>

        </div>

    );
}