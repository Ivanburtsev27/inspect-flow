package com.inspectflow.template.repository;

import com.inspectflow.template.entity.InspectionTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TemplateRepository
        extends JpaRepository<InspectionTemplate, Long> {
}