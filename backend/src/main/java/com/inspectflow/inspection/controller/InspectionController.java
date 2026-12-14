package com.inspectflow.inspection.controller;

import com.inspectflow.inspection.dto.InspectionCreateRequest;
import com.inspectflow.inspection.dto.InspectionResponse;
import com.inspectflow.inspection.service.InspectionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inspections")
@RequiredArgsConstructor
public class InspectionController {

    private final InspectionService inspectionService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InspectionResponse create(
            @Valid @RequestBody InspectionCreateRequest request
    ) {
        return inspectionService.create(request);
    }

    @GetMapping
    public List<InspectionResponse> findAll() {
        return inspectionService.findAll();
    }

    @GetMapping("/{id}")
    public InspectionResponse findById(
            @PathVariable Long id
    ) {
        return inspectionService.findById(id);
    }

    @GetMapping("/company/{companyId}")
    public List<InspectionResponse> findByCompanyId(
            @PathVariable Long companyId
    ) {
        return inspectionService.findByCompanyId(companyId);
    }
}