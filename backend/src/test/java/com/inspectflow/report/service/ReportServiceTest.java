package com.inspectflow.report.service;

import com.inspectflow.inspection.dto.InspectionResponse;
import com.inspectflow.inspection.model.*;
import com.inspectflow.inspection.service.InspectionService;
import com.inspectflow.report.engine.PdfGenerator;
import com.inspectflow.template.model.FieldDefinition;
import com.inspectflow.template.model.FieldType;
import com.inspectflow.template.model.TemplateSchema;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class ReportServiceTest {

    private final InspectionService inspections = mock(InspectionService.class);

    @Test
    void rendersSnapshotLabelsEscapesValuesAndIncludesUnansweredFields() {

        PdfGenerator generator = mock(PdfGenerator.class);

        byte[] expected = "%PDF-test"
                .getBytes(StandardCharsets.US_ASCII);

        when(inspections.findById(1L))
                .thenReturn(inspection(2));

        when(generator.generate(anyString()))
                .thenReturn(expected);

        ReportService service = new ReportService(
                inspections,
                templateEngine(),
                generator
        );

        assertArrayEquals(expected, service.generateReport(1L));

        ArgumentCaptor<String> html =
                ArgumentCaptor.forClass(String.class);

        verify(generator).generate(html.capture());

        assertTrue(html.getValue().contains("Компания &lt;Снимок&gt;"));

        assertTrue(html.getValue().contains(
                "&lt;script&gt;alert(1)&lt;/script&gt;"
        ));

        assertFalse(html.getValue().contains("<script>"));

        assertTrue(html.getValue().contains("Проверка 2"));

        assertTrue(html.getValue().contains("NOT_ANSWERED"));

        assertTrue(html.getValue().contains("NOT_EVALUATED"));

        assertTrue(html.getValue().contains("13.12.2026 12:00"));
    }

    @Test
    void propagatesNotFoundWithoutGeneratingPdf() {
        PdfGenerator generator = mock(PdfGenerator.class);
        when(inspections.findById(99L)).thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND));

        var exception = assertThrows(ResponseStatusException.class,
                () -> new ReportService(inspections, templateEngine(), generator)
                        .generateReport(99L));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        verifyNoInteractions(generator);
    }

    @Test
    @EnabledIfEnvironmentVariable(named = "RUN_PDF_TESTS", matches = "true")
    void generatesMultipagePdfWithChromium() throws Exception {
        when(inspections.findById(1L)).thenReturn(inspection(55));
        byte[] pdf = new ReportService(inspections, templateEngine(), new PdfGenerator())
                .generateReport(1L);

        assertTrue(pdf.length > 1000);
        assertEquals("%PDF-", new String(pdf, 0, 5, StandardCharsets.US_ASCII));
        Path preview = Path.of("build/reports/pdf/inspection-report.pdf");
        Files.createDirectories(preview.getParent());
        Files.write(preview, pdf);
    }

    private SpringTemplateEngine templateEngine() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode("HTML");
        resolver.setCharacterEncoding("UTF-8");
        SpringTemplateEngine engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);
        return engine;
    }

    private InspectionResponse inspection(int fieldCount) {
        List<FieldDefinition> fields = new ArrayList<>();
        List<InspectionAnswer> answers = new ArrayList<>();
        for (int i = 1; i <= fieldCount; i++) {
            fields.add(new FieldDefinition("field" + i, "Проверка " + i, FieldType.TEXT, false, null));
            if (i != 2) {
                answers.add(new InspectionAnswer("field" + i,
                        i == 1 ? "<script>alert(1)</script>" : "Оборудование проверено, замечаний нет.",
                        ComplianceStatus.NOT_APPLICABLE));
            }
        }
        return new InspectionResponse(1L, 2L, 3L, 4,
                new CompanySnapshot("Компания <Снимок>", "Вена, Центральная улица, 10", "Retail"),
                new TemplateSnapshot("Проверка безопасности", "Сохранённая версия шаблона",
                        new TemplateSchema(fields)),
                new InspectionAnswers(answers), InspectionResult.NOT_EVALUATED,
                LocalDateTime.of(2026, 12, 13, 12, 0));
    }
}
