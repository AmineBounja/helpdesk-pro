package com.helpdesk.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class CategoryDtos {
    private CategoryDtos() {}

    public record CategoryRequest(
            @NotBlank @Size(min = 2, max = 100) String name,
            @NotBlank @Size(min = 2, max = 30) String code,
            @Size(max = 400) String description,
            @NotNull @Min(1) @Max(720) Integer slaHours
    ) {}

    public record CategoryResponse(
            Long id,
            String name,
            String code,
            String description,
            Integer slaHours
    ) {}
}
