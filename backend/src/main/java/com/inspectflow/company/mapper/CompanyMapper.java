package com.inspectflow.company.mapper;

import com.inspectflow.company.dto.CompanyCreateRequest;
import com.inspectflow.company.dto.CompanyResponse;
import com.inspectflow.company.entity.Company;
import org.springframework.stereotype.Component;

@Component
public class CompanyMapper {

    public Company toEntity(CompanyCreateRequest request) {
        Company company = new Company();

        company.setName(request.name());
        company.setAddress(request.address());
        company.setBusinessType(request.businessType());

        return company;
    }

    public CompanyResponse toResponse(Company company) {
        return new CompanyResponse(
                company.getId(),
                company.getName(),
                company.getAddress(),
                company.getBusinessType(),
                company.getCreatedAt()
        );
    }

    public void updateEntity(
            Company company,
            CompanyCreateRequest request
    ) {
        company.setName(request.name());
        company.setAddress(request.address());
        company.setBusinessType(request.businessType());
    }
}