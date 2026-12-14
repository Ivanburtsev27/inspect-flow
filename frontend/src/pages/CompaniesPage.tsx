import { useEffect, useState } from 'react';

import { companyApi } from '../api/companyApi';
import CompanyForm from '../components/CompanyForm';

import type {
    Company,
    CompanyCreateRequest
} from '../types/company';

export default function CompaniesPage() {

    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);

    const [editingCompany, setEditingCompany] =
        useState<Company | null>(null);

    const [deletingId, setDeletingId] =
        useState<number | null>(null);

    useEffect(() => {

        companyApi.findAll()
            .then(setCompanies)
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    function openCreateForm() {
        setEditingCompany(null);
        setShowForm(true);
        setError(null);
    }

    function openEditForm(company: Company) {
        setEditingCompany(company);
        setShowForm(true);
        setError(null);
    }

    function closeForm() {
        setShowForm(false);
        setEditingCompany(null);
    }

    async function handleSave(data: CompanyCreateRequest) {

        if (editingCompany) {

            const updated = await companyApi.update(
                editingCompany.id,
                data
            );

            setCompanies(previous =>
                previous.map(company =>
                    company.id === updated.id
                        ? updated
                        : company
                )
            );

        } else {

            const created = await companyApi.create(data);

            setCompanies(previous => [
                ...previous,
                created
            ]);
        }

        closeForm();
    }

    async function handleDelete(company: Company) {

        const confirmed = window.confirm(
            `Delete company "${company.name}"?`
        );

        if (!confirmed) {
            return;
        }

        setError(null);
        setDeletingId(company.id);

        try {

            await companyApi.delete(company.id);

            setCompanies(previous =>
                previous.filter(item =>
                    item.id !== company.id
                )
            );

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to delete company'
            );

        } finally {
            setDeletingId(null);
        }
    }

    const filteredCompanies = companies.filter(company => {

        const query = search.trim().toLowerCase();

        return (
            company.name.toLowerCase().includes(query) ||
            company.address.toLowerCase().includes(query) ||
            company.businessType.toLowerCase().includes(query)
        );
    });

    return (
        <div>

            <h1>Companies</h1>

            <p className="page-description">
                Manage your registered companies.
            </p>

            {error && (
                <div className="error-message">{error}</div>
            )}

            <div className="page-toolbar">

                <input
                    className="search-input"
                    placeholder="Search companies..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <button
                    className="btn btn-primary"
                    onClick={openCreateForm}
                    disabled={loading || showForm || deletingId !== null}
                >
                    + Add company
                </button>

            </div>

            {showForm && (
                <CompanyForm
                    key={editingCompany?.id ?? 'new'}
                    initialData={editingCompany ?? undefined}
                    onSubmit={handleSave}
                    onCancel={closeForm}
                />
            )}

            {loading ? (

                <p>Loading companies...</p>

            ) : (

                <div className="table-container">

                    <table>
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Address</th>
                            <th>Business type</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>

                        {filteredCompanies.map(company => (

                            <tr key={company.id}>

                                <td>{company.id}</td>
                                <td>{company.name}</td>
                                <td>{company.address}</td>
                                <td>{company.businessType}</td>

                                <td>
                                    <div className="table-actions">

                                        <button
                                            className="btn btn-secondary"
                                            onClick={() =>
                                                openEditForm(company)
                                            }
                                            disabled={showForm || deletingId !== null}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="btn btn-danger"
                                            onClick={() =>
                                                handleDelete(company)
                                            }
                                            disabled={showForm || deletingId !== null}
                                        >
                                            {deletingId === company.id
                                                ? 'Deleting...'
                                                : 'Delete'}
                                        </button>

                                    </div>
                                </td>

                            </tr>

                        ))}

                        {filteredCompanies.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    No companies found.
                                </td>
                            </tr>
                        )}

                        </tbody>
                    </table>

                </div>

            )}

            <p className="page-description">
                Showing {filteredCompanies.length} of {companies.length} companies
            </p>

        </div>
    );
}