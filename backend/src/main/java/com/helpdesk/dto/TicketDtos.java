package com.helpdesk.dto;

import com.helpdesk.dto.AuthDtos.UserSummary;
import com.helpdesk.entity.TicketPriority;
import com.helpdesk.entity.TicketStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class TicketDtos {
    private TicketDtos() {}

    public record CreateTicketRequest(
            @NotBlank @Size(min = 3, max = 180) String title,
            @NotBlank @Size(min = 5, max = 4000) String description,
            @NotNull TicketPriority priority,
            @NotNull Long categoryId
    ) {}

    public record UpdateTicketRequest(
            @NotBlank @Size(min = 3, max = 180) String title,
            @NotBlank @Size(min = 5, max = 4000) String description,
            @NotNull TicketPriority priority,
            @NotNull Long categoryId
    ) {}

    public record UpdateStatusRequest(@NotNull TicketStatus status) {}
    public record UpdatePriorityRequest(@NotNull TicketPriority priority) {}
    public record AssignTicketRequest(Long assigneeId) {}

    public record CreateCommentRequest(
            @NotBlank @Size(max = 2500) String content,
            boolean internalNote
    ) {}

    public record CommentResponse(
            Long id,
            Long ticketId,
            String content,
            boolean internalNote,
            UserSummary author,
            Instant createdAt
    ) {}

    public record TicketResponse(
            Long id,
            String ticketKey,
            String title,
            String description,
            TicketStatus status,
            TicketPriority priority,
            Long categoryId,
            String categoryName,
            String categoryCode,
            Integer categorySlaHours,
            UserSummary requester,
            UserSummary assignee,
            Instant slaDueAt,
            boolean slaBreached,
            Instant resolvedAt,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record PageResponse<T>(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}
}
