package com.inspectflow.template.controller;

import com.inspectflow.template.dto.TemplateCreateRequest;
import com.inspectflow.template.dto.TemplateResponse;
import com.inspectflow.template.service.TemplateService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/templates")
@RequiredArgsConstructor
public class TemplateController {

    private final TemplateService templateService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TemplateResponse create(
            @Valid @RequestBody TemplateCreateRequest request
    ) {
        return templateService.create(request);
    }

    @GetMapping
    public List<TemplateResponse> findAll() {
        return templateService.findAll();
    }

    @GetMapping("/{id}")
    public TemplateResponse findById(@PathVariable Long id) {
        return templateService.findById(id);
    }

    @PutMapping("/{id}")
    public TemplateResponse update(
            @PathVariable Long id,
            @Valid @RequestBody TemplateCreateRequest request
    ) {
        return templateService.update(id, request);
    }
}