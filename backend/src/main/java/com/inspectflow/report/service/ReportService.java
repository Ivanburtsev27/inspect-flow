package com.inspectflow.report.service;

import com.inspectflow.inspection.dto.InspectionResponse;
import com.inspectflow.inspection.model.InspectionAnswer;
import com.inspectflow.inspection.service.InspectionService;

import com.inspectflow.report.engine.PdfGenerator;
import com.inspectflow.report.model.ReportRow;

import com.inspectflow.template.model.ComplianceRule;
import com.inspectflow.template.model.FieldDefinition;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final InspectionService inspectionService;
    private final SpringTemplateEngine templateEngine;
    private final PdfGenerator pdfGenerator;

    public byte[] generateReport(Long inspectionId) {

        InspectionResponse inspection =
                inspectionService.findById(inspectionId);

        List<ReportRow> rows = buildRows(inspection);

        Context context = new Context();

        context.setVariable("inspection", inspection);
        context.setVariable("rows", rows);

        context.setVariable(
                "inspectionDate",
                inspection.createdAt().format(
                        DateTimeFormatter.ofPattern(
                                "dd.MM.yyyy HH:mm"
                        )
                )
        );

        String html = templateEngine.process(
                "reports/inspection-report",
                context
        );

        return pdfGenerator.generate(html);
    }

    private List<ReportRow> buildRows(
            InspectionResponse inspection
    ) {

        Map<String, InspectionAnswer> answers =
                inspection.answers()
                        .answers()
                        .stream()
                        .collect(Collectors.toMap(
                                InspectionAnswer::fieldKey,
                                answer -> answer
                        ));

        List<ReportRow> rows = new ArrayList<>();

        for (FieldDefinition field :
                inspection.templateSnapshot()
                        .schema()
                        .fields()) {

            InspectionAnswer answer =
                    answers.get(field.key());

            rows.add(new ReportRow(
                    field.label(),
                    formatValue(
                            answer != null
                                    ? answer.value()
                                    : null
                    ),
                    formatRule(field.rule()),
                    answer != null
                            ? answer.complianceStatus().name()
                            : "NOT_ANSWERED"
            ));
        }

        return rows;
    }

    private String formatValue(Object value) {

        if (value == null) {
            return "—";
        }

        if (value instanceof Boolean bool) {
            return bool ? "Yes" : "No";
        }

        return value.toString();
    }

    private String formatRule(ComplianceRule rule) {

        if (rule == null) {
            return "—";
        }

        String operator = switch (rule.operator()) {

            case EQUALS -> "=";
            case GREATER_THAN -> ">";
            case LESS_THAN -> "<";
            case GREATER_OR_EQUAL -> "≥";
            case LESS_OR_EQUAL -> "≤";
        };

        return operator + " "
                + formatValue(rule.expectedValue());
    }
}