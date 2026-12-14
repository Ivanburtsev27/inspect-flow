package com.inspectflow.inspection.service;

import com.inspectflow.company.entity.Company;
import com.inspectflow.company.repository.CompanyRepository;
import com.inspectflow.inspection.dto.InspectionCreateRequest;
import com.inspectflow.inspection.engine.RuleEngine;
import com.inspectflow.inspection.entity.Inspection;
import com.inspectflow.inspection.mapper.InspectionMapper;
import com.inspectflow.inspection.model.ComplianceStatus;
import com.inspectflow.inspection.model.InspectionResult;
import com.inspectflow.inspection.repository.InspectionRepository;
import com.inspectflow.inspection.validator.InspectionValidator;
import com.inspectflow.template.entity.InspectionTemplate;
import com.inspectflow.template.model.*;
import com.inspectflow.template.repository.TemplateRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class InspectionServiceTest {

    private final InspectionRepository inspections = mock(InspectionRepository.class);
    private final CompanyRepository companies = mock(CompanyRepository.class);
    private final TemplateRepository templates = mock(TemplateRepository.class);
    private final InspectionService service = new InspectionService(
            inspections, companies, templates, new InspectionValidator(),
            new RuleEngine(), new InspectionMapper());
    private Company company;
    private InspectionTemplate template;

    @BeforeEach
    void setUp() {
        company = new Company();
        company.setId(1L);
        company.setName("Company");
        company.setAddress("Address");
        company.setBusinessType("Retail");
        template = new InspectionTemplate();
        template.setId(2L);
        template.setName("Safety");
        template.setDescription("Safety check");
        template.setVersion(3);
        template.setSchema(new TemplateSchema(List.of(
                new FieldDefinition("safe", "Safe", FieldType.BOOLEAN, true,
                        new ComplianceRule(RuleOperator.EQUALS, true)))));
        when(companies.findById(1L)).thenReturn(Optional.of(company));
        when(templates.findById(2L)).thenReturn(Optional.of(template));
    }

    @Test
    void createsEvaluatedInspectionAndPreservesSnapshots() {
        LocalDateTime createdAt = LocalDateTime.of(2026, 12, 13, 12, 0);
        when(inspections.save(any(Inspection.class))).thenAnswer(invocation -> {
            Inspection inspection = invocation.getArgument(0);
            inspection.setId(10L);
            inspection.setCreatedAt(createdAt);
            return inspection;
        });

        var response = service.create(request(3, Map.of("safe", true)));
        company.setName("Renamed company");
        template.setName("Renamed template");
        template.setVersion(4);

        assertAll(
                () -> assertEquals(10L, response.id()),
                () -> assertEquals(1L, response.companyId()),
                () -> assertEquals(2L, response.templateId()),
                () -> assertEquals("Company", response.companySnapshot().name()),
                () -> assertEquals("Address", response.companySnapshot().address()),
                () -> assertEquals("Retail", response.companySnapshot().businessType()),
                () -> assertEquals("Safety", response.templateSnapshot().name()),
                () -> assertEquals("Safety check", response.templateSnapshot().description()),
                () -> assertEquals(template.getSchema(), response.templateSnapshot().schema()),
                () -> assertEquals(3, response.templateVersion()),
                () -> assertEquals(InspectionResult.PASSED, response.result()),
                () -> assertEquals(ComplianceStatus.COMPLIANT,
                        response.answers().answers().getFirst().complianceStatus()),
                () -> assertEquals(createdAt, response.createdAt())
        );
        verify(inspections).save(any(Inspection.class));
    }

    @Test
    void rejectsStaleTemplateVersionWithoutSaving() {
        assertStatus(HttpStatus.CONFLICT, () -> service.create(request(2, Map.of("safe", true))));
        verifyNoInteractions(inspections);
    }

    @Test
    void rejectsInvalidAnswersBeforeEvaluationAndSaving() {
        assertStatus(HttpStatus.BAD_REQUEST, () -> service.create(request(3, Map.of("safe", "true"))));
        verifyNoInteractions(inspections);
    }

    @Test
    void returnsNotFoundForMissingCompanyOrTemplate() {
        when(companies.findById(1L)).thenReturn(Optional.empty());
        assertStatus(HttpStatus.NOT_FOUND, () -> service.create(request(3, Map.of("safe", true))));
        when(companies.findById(1L)).thenReturn(Optional.of(company));
        when(templates.findById(2L)).thenReturn(Optional.empty());
        assertStatus(HttpStatus.NOT_FOUND, () -> service.create(request(3, Map.of("safe", true))));
        verifyNoInteractions(inspections);
    }

    @Test
    void readsSavedSnapshotsWhenSourceNamesHaveChanged() {
        Inspection inspection = new InspectionMapper().toEntity(company, template,
                new RuleEngine().evaluate(template.getSchema(), Map.of("safe", false)),
                InspectionResult.FAILED);
        inspection.setId(10L);
        company.setName("New name");
        template.setName("New template");
        when(inspections.findById(10L)).thenReturn(Optional.of(inspection));
        when(inspections.findAll()).thenReturn(List.of(inspection));

        var response = service.findById(10L);

        assertEquals("Company", response.companySnapshot().name());
        assertEquals("Safety", response.templateSnapshot().name());
        assertEquals(InspectionResult.FAILED, response.result());
        assertEquals(List.of(response), service.findAll());
        assertStatus(HttpStatus.NOT_FOUND, () -> service.findById(99L));
    }

    private InspectionCreateRequest request(int version, Map<String, Object> answers) {
        return new InspectionCreateRequest(1L, 2L, version, answers);
    }

    private void assertStatus(HttpStatus status, Runnable action) {
        var exception = assertThrows(ResponseStatusException.class, action::run);
        assertEquals(status, exception.getStatusCode());
    }
}
