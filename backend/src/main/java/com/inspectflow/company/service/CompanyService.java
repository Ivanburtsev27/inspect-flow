package com.inspectflow.company.service;

import com.inspectflow.company.dto.CompanyCreateRequest;
import com.inspectflow.company.dto.CompanyResponse;
import com.inspectflow.company.entity.Company;
import com.inspectflow.company.mapper.CompanyMapper;
import com.inspectflow.company.repository.CompanyRepository;
import com.inspectflow.inspection.repository.InspectionRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyMapper companyMapper;
    private final InspectionRepository inspectionRepository;
    @Transactional
    public CompanyResponse create(CompanyCreateRequest request) {
        Company company = companyMapper.toEntity(request);

        Company savedCompany = companyRepository.save(company);

        return companyMapper.toResponse(savedCompany);
    }

    public List<CompanyResponse> findAll() {
        return companyRepository.findAll()
                .stream()
                .map(companyMapper::toResponse)
                .toList();
    }

    public CompanyResponse findById(Long id) {
        Company company = getCompany(id);

        return companyMapper.toResponse(company);
    }

    @Transactional
    public CompanyResponse update(
            Long id,
            CompanyCreateRequest request
    ) {
        Company company = getCompany(id);

        companyMapper.updateEntity(company, request);

        return companyMapper.toResponse(company);
    }

    @Transactional
    public void delete(Long id) {

        Company company = getCompany(id);

        if (inspectionRepository.existsByCompanyId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Company cannot be deleted because it has inspections"
            );
        }

        companyRepository.delete(company);
    }

    private Company getCompany(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Company not found with id: " + id
                ));
    }
}