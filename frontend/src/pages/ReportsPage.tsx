import { useEffect, useState } from 'react';

import { inspectionApi } from '../api/inspectionApi';
import InspectionDetails from '../components/InspectionDetails';

import type {
    Inspection,
    InspectionResult
} from '../types/inspection';

export default function ReportsPage() {

    const [reports, setReports] =
        useState<Inspection[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [search, setSearch] = useState('');

    const [resultFilter, setResultFilter] =
        useState<InspectionResult | 'ALL'>('ALL');

    const [sortOrder, setSortOrder] =
        useState<'NEWEST' | 'OLDEST'>('NEWEST');

    const [selectedReport, setSelectedReport] =
        useState<Inspection | null>(null);

    useEffect(() => {

        inspectionApi.findAll()
            .then(setReports)
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    const passed = reports.filter(
        report => report.result === 'PASSED'
    ).length;

    const failed = reports.filter(
        report => report.result === 'FAILED'
    ).length;

    const notEvaluated = reports.filter(
        report => report.result === 'NOT_EVALUATED'
    ).length;

    const filteredReports = reports

        .filter(report => {

            const query = search.trim().toLowerCase();

            const matchesSearch =
                report.companySnapshot.name
                    .toLowerCase().includes(query) ||

                report.templateSnapshot.name
                    .toLowerCase().includes(query) ||

                report.companySnapshot.address
                    .toLowerCase().includes(query) ||

                String(report.id).includes(query);

            const matchesResult =
                resultFilter === 'ALL' ||
                report.result === resultFilter;

            return matchesSearch && matchesResult;

        })

        .sort((a, b) => {

            const first =
                new Date(a.createdAt).getTime();

            const second =
                new Date(b.createdAt).getTime();

            return sortOrder === 'NEWEST'
                ? second - first
                : first - second;
        });

    if (loading) {
        return <p>Loading reports...</p>;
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

            <h1>Reports</h1>

            <p className="page-description">
                Browse and download completed inspection reports.
            </p>

            <div className="reports-statistics">

                <div className="summary-item">
                    <span>Total reports</span>
                    <strong>{reports.length}</strong>
                </div>

                <div className="summary-item">
                    <span>Passed</span>
                    <strong className="status-PASSED">
                        {passed}
                    </strong>
                </div>

                <div className="summary-item">
                    <span>Failed</span>
                    <strong className="status-FAILED">
                        {failed}
                    </strong>
                </div>

                <div className="summary-item">
                    <span>Not evaluated</span>
                    <strong className="status-NOT_EVALUATED">
                        {notEvaluated}
                    </strong>
                </div>

            </div>

            <div className="reports-toolbar">

                <input
                    className="search-input"
                    placeholder="Search reports..."
                    value={search}
                    onChange={e =>
                        setSearch(e.target.value)
                    }
                />

                <select
                    value={resultFilter}
                    onChange={e =>
                        setResultFilter(
                            e.target.value as
                                InspectionResult | 'ALL'
                        )
                    }
                >
                    <option value="ALL">
                        All results
                    </option>

                    <option value="PASSED">
                        Passed
                    </option>

                    <option value="FAILED">
                        Failed
                    </option>

                    <option value="NOT_EVALUATED">
                        Not evaluated
                    </option>
                </select>

                <select
                    value={sortOrder}
                    onChange={e =>
                        setSortOrder(
                            e.target.value as
                                'NEWEST' | 'OLDEST'
                        )
                    }
                >
                    <option value="NEWEST">
                        Newest first
                    </option>

                    <option value="OLDEST">
                        Oldest first
                    </option>
                </select>

                <button
                    className="btn btn-secondary"
                    onClick={() => {
                        setSearch('');
                        setResultFilter('ALL');
                        setSortOrder('NEWEST');
                    }}
                >
                    Reset filters
                </button>

            </div>

            {selectedReport && (

                <InspectionDetails
                    inspection={selectedReport}
                    onClose={() => setSelectedReport(null)}
                />

            )}

            <div className="table-container">

                <table>

                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Company</th>
                        <th>Template</th>
                        <th>Date</th>
                        <th>Result</th>
                        <th>Actions</th>
                    </tr>
                    </thead>

                    <tbody>

                    {filteredReports.map(report => (

                        <tr key={report.id}>

                            <td>#{report.id}</td>

                            <td>

                                <strong>
                                    {report.companySnapshot.name}
                                </strong>

                                <div className="muted-text">
                                    {report.companySnapshot.address}
                                </div>

                            </td>

                            <td>

                                {report.templateSnapshot.name}

                                <div className="muted-text">
                                    Version {report.templateVersion}
                                </div>

                            </td>

                            <td>
                                {new Date(
                                    report.createdAt
                                ).toLocaleString()}
                            </td>

                            <td
                                className={`status-${report.result}`}
                            >
                                {report.result.replaceAll('_', ' ')}
                            </td>

                            <td>

                                <div className="table-actions">

                                    <button
                                        className="btn btn-secondary"
                                        onClick={() =>
                                            setSelectedReport(report)
                                        }
                                    >
                                        View
                                    </button>

                                    <a
                                        className="btn btn-primary"
                                        href={inspectionApi.reportUrl(
                                            report.id
                                        )}
                                    >
                                        PDF
                                    </a>

                                </div>

                            </td>

                        </tr>

                    ))}

                    {filteredReports.length === 0 && (

                        <tr>
                            <td colSpan={6}>
                                No reports found.
                            </td>
                        </tr>

                    )}

                    </tbody>

                </table>

            </div>

            <p className="page-description">
                Showing {filteredReports.length} of {reports.length} reports
            </p>

        </div>

    );
}