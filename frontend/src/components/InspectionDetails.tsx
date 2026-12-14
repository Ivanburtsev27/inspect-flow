import { inspectionApi } from '../api/inspectionApi';

import type {
    Inspection,
    AnswerValue
} from '../types/inspection';

interface InspectionDetailsProps {
    inspection: Inspection;
    onClose: () => void;
}

function formatValue(value: AnswerValue): string {

    if (value === null || value === undefined) {
        return '—';
    }

    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    return String(value);
}

export default function InspectionDetails({
                                              inspection,
                                              onClose,
                                          }: InspectionDetailsProps) {

    const compliant = inspection.answers.answers.filter(
        answer => answer.complianceStatus === 'COMPLIANT'
    ).length;

    const violations = inspection.answers.answers.filter(
        answer => answer.complianceStatus === 'NON_COMPLIANT'
    ).length;

    return (

        <div className="panel inspection-details">

            <div className="field-header">

                <h2>Inspection #{inspection.id}</h2>

                <button
                    className="btn btn-secondary"
                    onClick={onClose}
                >
                    Close
                </button>

            </div>

            <p>
                <strong>Company: </strong>
                {inspection.companySnapshot.name}
            </p>

            <p>
                <strong>Address: </strong>
                {inspection.companySnapshot.address}
            </p>

            <p>
                <strong>Template: </strong>
                {inspection.templateSnapshot.name}
            </p>

            <p>
                <strong>Template version: </strong>
                {inspection.templateVersion}
            </p>

            <p>
                <strong>Date: </strong>
                {new Date(
                    inspection.createdAt
                ).toLocaleString()}
            </p>

            <div className="result-summary">

                <div className="summary-item">
                    <span>Compliant fields</span>
                    <strong className="status-COMPLIANT">
                        {compliant}
                    </strong>
                </div>

                <div className="summary-item">
                    <span>Violations</span>
                    <strong className="status-NON_COMPLIANT">
                        {violations}
                    </strong>
                </div>

                <div className="summary-item">
                    <span>Overall result</span>
                    <strong
                        className={`status-${inspection.result}`}
                    >
                        {inspection.result}
                    </strong>
                </div>

            </div>

            <div className="table-container">

                <table>

                    <thead>
                    <tr>
                        <th>Parameter</th>
                        <th>Actual value</th>
                        <th>Status</th>
                    </tr>
                    </thead>

                    <tbody>

                    {inspection.templateSnapshot.schema.fields
                        .map(field => {

                            const answer =
                                inspection.answers.answers.find(
                                    item =>
                                        item.fieldKey === field.key
                                );

                            const status =
                                answer?.complianceStatus
                                ?? 'NOT_ANSWERED';

                            return (

                                <tr key={field.key}>

                                    <td>{field.label}</td>

                                    <td>
                                        {formatValue(
                                            answer?.value ?? null
                                        )}
                                    </td>

                                    <td className={`status-${status}`}>
                                        {status.replaceAll('_', ' ')}
                                    </td>

                                </tr>

                            );
                        })}

                    </tbody>

                </table>

            </div>

            <div className="form-actions">

                <a
                    className="btn btn-primary"
                    href={inspectionApi.reportUrl(inspection.id)}
                >
                    Download PDF
                </a>

            </div>

        </div>

    );
}