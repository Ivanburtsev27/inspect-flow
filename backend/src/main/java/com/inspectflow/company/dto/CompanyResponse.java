package com.inspectflow.company.dto;

import java.time.LocalDateTime;

public record CompanyResponse(
        Long id,
        String name,
        String address,
        String businessType,
        LocalDateTime createdAt
) {
}