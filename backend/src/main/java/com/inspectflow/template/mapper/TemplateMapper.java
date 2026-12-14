package com.inspectflow.template.mapper;

import com.inspectflow.template.dto.TemplateCreateRequest;
import com.inspectflow.template.dto.TemplateResponse;
import com.inspectflow.template.entity.InspectionTemplate;
import org.springframework.stereotype.Component;

@Component
public class TemplateMapper {

    public InspectionTemplate toEntity(
            TemplateCreateRequest request
    ) {
        InspectionTemplate template = new InspectionTemplate();

        template.setName(request.name());
        template.setDescription(request.description());
        template.setSchema(request.schema());

        return template;
    }

    public TemplateResponse toResponse(
            InspectionTemplate template
    ) {
        return new TemplateResponse(
                template.getId(),
                template.getName(),
                template.getDescription(),
                template.getVersion(),
                template.getSchema(),
                template.getCreatedAt()
        );
    }

    public void updateEntity(
            InspectionTemplate template,
            TemplateCreateRequest request
    ) {
        template.setName(request.name());
        template.setDescription(request.description());
        template.setSchema(request.schema());
    }
}