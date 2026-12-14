package com.inspectflow.inspection.repository;

import com.inspectflow.inspection.entity.Inspection;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InspectionRepository
        extends JpaRepository<Inspection, Long> {

    List<Inspection> findAllByCompanyId(Long companyId);

    List<Inspection> findAllByTemplateId(Long templateId);

    boolean existsByCompanyId(Long companyId);
}