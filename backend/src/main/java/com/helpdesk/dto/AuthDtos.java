package com.helpdesk.dto;

import com.helpdesk.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank(message = "Le nom complet est obligatoire")
            @Size(min = 2, max = 120)
            String fullName,

            @NotBlank(message = "L'email est obligatoire")
            @Email(message = "Email invalide")
            String email,

            @NotBlank(message = "Le mot de passe est obligatoire")
            @Size(min = 6, max = 100)
            String password,

            @Size(max = 100)
            String department
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record UserSummary(
            Long id,
            String fullName,
            String email,
            Role role,
            String department,
            boolean enabled
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            long expiresInMs,
            UserSummary user
    ) {}
}
