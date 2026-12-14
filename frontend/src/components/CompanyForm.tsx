import { useState } from 'react';
import type { FormEvent } from 'react';

import type {
    CompanyCreateRequest
} from '../types/company';

interface CompanyFormProps {
    initialData?: CompanyCreateRequest;
    onSubmit: (data: CompanyCreateRequest) => Promise<void>;
    onCancel: () => void;
}

export default function CompanyForm({
                                        initialData,
                                        onSubmit,
                                        onCancel,
                                    }: CompanyFormProps) {

    const [name, setName] = useState(initialData?.name ?? '');
    const [address, setAddress] = useState(initialData?.address ?? '');
    const [businessType, setBusinessType] = useState(
        initialData?.businessType ?? ''
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        setError(null);
        setSaving(true);

        try {
            await onSubmit({
                name: name.trim(),
                address: address.trim(),
                businessType: businessType.trim(),
            });

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to save company'
            );

        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="company-form" onSubmit={handleSubmit}>

            <h2>
                {initialData ? 'Edit company' : 'New company'}
            </h2>

            {error && (
                <div className="error-message">{error}</div>
            )}

            <label>
                Company name

                <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    maxLength={255}
                />
            </label>

            <label>
                Address

                <input
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    required
                    maxLength={500}
                />
            </label>

            <label>
                Business type

                <input
                    value={businessType}
                    onChange={e => setBusinessType(e.target.value)}
                    required
                    maxLength={100}
                    placeholder="RESTAURANT"
                />
            </label>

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
                    {saving ? 'Saving...' : 'Save company'}
                </button>

            </div>

        </form>
    );
}