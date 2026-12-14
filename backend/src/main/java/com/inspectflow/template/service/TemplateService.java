package com.inspectflow.template.service;

import com.inspectflow.template.dto.TemplateCreateRequest;
import com.inspectflow.template.dto.TemplateResponse;
import com.inspectflow.template.entity.InspectionTemplate;
import com.inspectflow.template.mapper.TemplateMapper;
import com.inspectflow.template.repository.TemplateRepository;
import com.inspectflow.template.validator.TemplateValidator;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TemplateService {

    private final TemplateRepository templateRepository;
    private final TemplateMapper templateMapper;
    private final TemplateValidator templateValidator;

    @Transactional
    public TemplateResponse create(
            TemplateCreateRequest request
    ) {
        templateValidator.validate(request.schema());

        InspectionTemplate template =
                templateMapper.toEntity(request);

        template.setVersion(1);

        InspectionTemplate savedTemplate =
                templateRepository.save(template);

        return templateMapper.toResponse(savedTemplate);
    }

    public List<TemplateResponse> findAll() {
        return templateRepository.findAll()
                .stream()
                .map(templateMapper::toResponse)
                .toList();
    }

    public TemplateResponse findById(Long id) {
        return templateMapper.toResponse(getTemplate(id));
    }

    @Transactional
    public TemplateResponse update(
            Long id,
            TemplateCreateRequest request
    ) {
        InspectionTemplate template = getTemplate(id);

        templateValidator.validate(request.schema());

        templateMapper.updateEntity(template, request);

        template.setVersion(template.getVersion() + 1);

        return templateMapper.toResponse(template);
    }

    private InspectionTemplate getTemplate(Long id) {

        return templateRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Template not found with id: " + id
                ));
    }
}