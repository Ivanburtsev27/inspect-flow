import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { companyApi } from '../api/companyApi';
import { templateApi } from '../api/templateApi';
import { inspectionApi } from '../api/inspectionApi';

import type { Company } from '../types/company';
import type { InspectionTemplate } from '../types/template';
import type { Inspection } from '../types/inspection';

export default function DashboardPage() {

    const [companies, setCompanies] =
        useState<Company[]>([]);

    const [templates, setTemplates] =
        useState<InspectionTemplate[]>([]);

    const [inspections, setInspections] =
        useState<Inspection[]>([]);

    const [loading, setLoading] = useState(true);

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

    const total = inspections.length;

    const passed = inspections.filter(
        inspection => inspection.result === 'PASSED'
    ).length;

    const failed = inspections.filter(
        inspection => inspection.result === 'FAILED'
    ).length;

    const notEvaluated = inspections.filter(
        inspection => inspection.result === 'NOT_EVALUATED'
    ).length;

    const evaluated = passed + failed;

    const successRate = evaluated > 0
        ? Math.round((passed / evaluated) * 100)
        : null;

    function percentage(value: number): number {

        return total > 0
            ? (value / total) * 100
            : 0;
    }

    const recentInspections = [...inspections]

        .sort((a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )

        .slice(0, 5);

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return (
            <div className="error-message">
                {error}
            </div>
        );
    }

    return (

        <div>

            <h1>Dashboard</h1>

            <p className="page-description">
                Inspection management overview.
            </p>

            <div className="dashboard-statistics">

                <Link
                    to="/companies"
                    className="summary-item dashboard-card"
                >
                    <span>Companies</span>
                    <strong>{companies.length}</strong>
                </Link>

                <Link
                    to="/templates"
                    className="summary-item dashboard-card"
                >
                    <span>Templates</span>
                    <strong>{templates.length}</strong>
                </Link>

                <Link
                    to="/inspections"
                    className="summary-item dashboard-card"
                >
                    <span>Total inspections</span>
                    <strong>{total}</strong>
                </Link>

                <div className="summary-item dashboard-card">

                    <span>Success rate</span>

                    <strong className="status-PASSED">
                        {successRate === null
                            ? '—'
                            : `${successRate}%`}
                    </strong>

                    <span>Evaluated inspections only</span>

                </div>

            </div>

            <div className="panel dashboard-panel">

                <h2>Inspection results</h2>

                <div className="statistic-row">

                    <div className="statistic-label">
                        <span>Passed</span>

                        <strong className="status-PASSED">
                            {passed}
                        </strong>
                    </div>

                    <div className="progress-track">

                        <div
                            className="progress-bar progress-passed"
                            style={{
                                width: `${percentage(passed)}%`
                            }}
                        />

                    </div>

                </div>

                <div className="statistic-row">

                    <div className="statistic-label">
                        <span>Failed</span>

                        <strong className="status-FAILED">
                            {failed}
                        </strong>
                    </div>

                    <div className="progress-track">

                        <div
                            className="progress-bar progress-failed"
                            style={{
                                width: `${percentage(failed)}%`
                            }}
                        />

                    </div>

                </div>

                <div className="statistic-row">

                    <div className="statistic-label">
                        <span>Not evaluated</span>

                        <strong>{notEvaluated}</strong>
                    </div>

                    <div className="progress-track">

                        <div
                            className="progress-bar progress-neutral"
                            style={{
                                width: `${percentage(notEvaluated)}%`
                            }}
                        />

                    </div>

                </div>

            </div>

            <div className="panel dashboard-panel">

                <div className="field-header">

                    <h2>Recent inspections</h2>

                    <Link
                        to="/reports"
                        className="btn btn-secondary"
                    >
                        View all
                    </Link>

                </div>

                <div className="table-container">

                    <table>

                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Company</th>
                            <th>Template</th>
                            <th>Date</th>
                            <th>Result</th>
                        </tr>
                        </thead>

                        <tbody>

                        {recentInspections.map(inspection => (

                            <tr key={inspection.id}>

                                <td>#{inspection.id}</td>

                                <td>
                                    {inspection.companySnapshot.name}
                                </td>

                                <td>
                                    {inspection.templateSnapshot.name}
                                </td>

                                <td>
                                    {new Date(
                                        inspection.createdAt
                                    ).toLocaleString()}
                                </td>

                                <td
                                    className={`status-${inspection.result}`}
                                >
                                    {inspection.result.replaceAll('_', ' ')}
                                </td>

                            </tr>

                        ))}

                        {recentInspections.length === 0 && (

                            <tr>
                                <td colSpan={5}>
                                    No inspections yet.
                                </td>
                            </tr>

                        )}

                        </tbody>

                    </table>

                </div>

            </div>

            <div className="panel dashboard-panel">

                <h2>Quick actions</h2>

                <div className="quick-actions">

                    <Link
                        to="/companies"
                        className="btn btn-secondary"
                    >
                        Manage companies
                    </Link>

                    <Link
                        to="/templates"
                        className="btn btn-secondary"
                    >
                        Manage templates
                    </Link>

                    <Link
                        to="/inspections"
                        className="btn btn-primary"
                    >
                        + New inspection
                    </Link>

                    <Link
                        to="/reports"
                        className="btn btn-secondary"
                    >
                        View reports
                    </Link>

                </div>

            </div>

        </div>

    );
}