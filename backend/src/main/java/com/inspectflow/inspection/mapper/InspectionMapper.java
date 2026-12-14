package com.inspectflow.inspection.mapper;

import com.inspectflow.company.entity.Company;
import com.inspectflow.template.entity.InspectionTemplate;
import com.inspectflow.inspection.entity.Inspection;
import com.inspectflow.inspection.dto.InspectionResponse;
import com.inspectflow.inspection.model.*;

import org.springframework.stereotype.Component;

@Component
public class InspectionMapper {

    public Inspection toEntity(
            Company company,
            InspectionTemplate template,
            InspectionAnswers answers,
            InspectionResult result
    ) {

        Inspection inspection = new Inspection();

        inspection.setCompany(company);
        inspection.setTemplate(template);
        inspection.setTemplateVersion(template.getVersion());

        inspection.setCompanySnapshot(
                new CompanySnapshot(
                        company.getName(),
                        company.getAddress(),
                        company.getBusinessType()
                )
        );

        inspection.setTemplateSnapshot(
                new TemplateSnapshot(
                        template.getName(),
                        template.getDescription(),
                        template.getSchema()
                )
        );

        inspection.setAnswers(answers);
        inspection.setResult(result);

        return inspection;
    }

    public InspectionResponse toResponse(
            Inspection inspection
    ) {

        return new InspectionResponse(
                inspection.getId(),
                inspection.getCompany().getId(),
                inspection.getTemplate().getId(),
                inspection.getTemplateVersion(),
                inspection.getCompanySnapshot(),
                inspection.getTemplateSnapshot(),
                inspection.getAnswers(),
                inspection.getResult(),
                inspection.getCreatedAt()
        );
    }
}