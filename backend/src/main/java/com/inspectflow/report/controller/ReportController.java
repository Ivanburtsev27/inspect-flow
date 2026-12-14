package com.inspectflow.report.controller;

import com.inspectflow.report.service.ReportService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/inspections")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping(
            value = "/{id}/report",
            produces = MediaType.APPLICATION_PDF_VALUE
    )
    public ResponseEntity<byte[]> downloadReport(
            @PathVariable Long id
    ) {

        byte[] pdf = reportService.generateReport(id);

        String fileName = "inspection-" + id + ".pdf";

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(fileName)
                                .build()
                                .toString()
                )
                .contentLength(pdf.length)
                .body(pdf);
    }
}