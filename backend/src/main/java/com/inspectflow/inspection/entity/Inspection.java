package com.inspectflow.inspection.entity;

import com.inspectflow.company.entity.Company;
import com.inspectflow.template.entity.InspectionTemplate;
import com.inspectflow.inspection.model.*;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "inspections")
@Getter
@Setter
@NoArgsConstructor
public class Inspection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "template_id", nullable = false)
    private InspectionTemplate template;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "company_snapshot",
            columnDefinition = "JSON",
            nullable = false
    )
    private CompanySnapshot companySnapshot;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "template_snapshot",
            columnDefinition = "JSON",
            nullable = false
    )
    private TemplateSnapshot templateSnapshot;

    @Column(name = "template_version", nullable = false)
    private Integer templateVersion;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "answers_json",
            columnDefinition = "JSON",
            nullable = false
    )
    private InspectionAnswers answers;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private InspectionResult result;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}