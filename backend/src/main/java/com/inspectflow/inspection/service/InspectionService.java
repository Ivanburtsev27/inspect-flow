package com.inspectflow.inspection.service;

import com.inspectflow.company.entity.Company;
import com.inspectflow.company.repository.CompanyRepository;

import com.inspectflow.template.entity.InspectionTemplate;
import com.inspectflow.template.repository.TemplateRepository;

import com.inspectflow.inspection.dto.InspectionCreateRequest;
import com.inspectflow.inspection.dto.InspectionResponse;
import com.inspectflow.inspection.engine.RuleEngine;
import com.inspectflow.inspection.entity.Inspection;
import com.inspectflow.inspection.mapper.InspectionMapper;
import com.inspectflow.inspection.model.*;
import com.inspectflow.inspection.repository.InspectionRepository;
import com.inspectflow.inspection.validator.InspectionValidator;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InspectionService {

    private final InspectionRepository inspectionRepository;
    private final CompanyRepository companyRepository;
    private final TemplateRepository templateRepository;

    private final InspectionValidator inspectionValidator;
    private final RuleEngine ruleEngine;
    private final InspectionMapper inspectionMapper;

    @Transactional
    public InspectionResponse create(
            InspectionCreateRequest request
    ) {

        Company company = companyRepository
                .findById(request.companyId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Company not found"
                ));

        InspectionTemplate template = templateRepository
                .findById(request.templateId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Template not found"
                ));

        if (!Objects.equals(
                template.getVersion(),
                request.templateVersion()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Template version has changed"
            );
        }

        inspectionValidator.validate(
                template.getSchema(),
                request.answers()
        );

        InspectionAnswers evaluatedAnswers =
                ruleEngine.evaluate(
                        template.getSchema(),
                        request.answers()
                );

        InspectionResult result =
                ruleEngine.calculateResult(
                        template.getSchema(),
                        evaluatedAnswers
                );

        Inspection inspection =
                inspectionMapper.toEntity(
                        company,
                        template,
                        evaluatedAnswers,
                        result
                );

        Inspection savedInspection =
                inspectionRepository.save(inspection);

        return inspectionMapper.toResponse(savedInspection);
    }

    public List<InspectionResponse> findAll() {

        return inspectionRepository.findAll()
                .stream()
                .map(inspectionMapper::toResponse)
                .toList();
    }

    public InspectionResponse findById(Long id) {

        Inspection inspection = inspectionRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Inspection not found with id: " + id
                ));

        return inspectionMapper.toResponse(inspection);
    }

    public List<InspectionResponse> findByCompanyId(
            Long companyId
    ) {

        if (!companyRepository.existsById(companyId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Company not found"
            );
        }

        return inspectionRepository
                .findAllByCompanyId(companyId)
                .stream()
                .map(inspectionMapper::toResponse)
                .toList();
    }
}