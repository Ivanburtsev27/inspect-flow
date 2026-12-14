export interface Company {
    id: number;
    name: string;
    address: string;
    businessType: string;
    createdAt: string;
}

export interface CompanyCreateRequest {
    name: string;
    address: string;
    businessType: string;
}