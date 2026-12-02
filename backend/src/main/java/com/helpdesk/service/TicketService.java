package com.helpdesk.service;

import com.helpdesk.dto.TicketDtos.*;
import com.helpdesk.entity.*;
import com.helpdesk.exception.BadRequestException;
import com.helpdesk.exception.ResourceNotFoundException;
import com.helpdesk.repository.TicketCommentRepository;
import com.helpdesk.repository.TicketRepository;
import com.helpdesk.repository.UserRepository;
import com.helpdesk.security.UserPrincipal;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final TicketCommentRepository commentRepository;
    private final CategoryService categoryService;
    private final UserRepository userRepository;

    public TicketService(
            TicketRepository ticketRepository,
            TicketCommentRepository commentRepository,
            CategoryService categoryService,
            UserRepository userRepository
    ) {
        this.ticketRepository = ticketRepository;
        this.commentRepository = commentRepository;
        this.categoryService = categoryService;
        this.userRepository = userRepository;
    }

    public PageResponse<TicketResponse> list(
            UserPrincipal principal,
            TicketStatus status,
            TicketPriority priority,
            Long categoryId,
            Long assigneeId,
            boolean mineOnly,
            boolean unassignedOnly,
            boolean slaBreachedOnly,
            String search,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim().toLowerCase(Locale.ROOT);
        Instant now = Instant.now();

        Specification<Ticket> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!principal.isStaff()) {
                predicates.add(cb.equal(root.get("requester").get("id"), principal.getId()));
            } else if (mineOnly) {
                predicates.add(cb.equal(root.get("assignee").get("id"), principal.getId()));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (priority != null) {
                predicates.add(cb.equal(root.get("priority"), priority));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (unassignedOnly) {
                predicates.add(cb.isNull(root.get("assignee")));
            } else if (assigneeId != null) {
                predicates.add(cb.equal(root.get("assignee").get("id"), assigneeId));
            }
            if (slaBreachedOnly) {
                predicates.add(cb.not(root.get("status").in(TicketStatus.RESOLVED, TicketStatus.CLOSED)));
                predicates.add(cb.lessThan(root.get("slaDueAt"), now));
            }
            if (cleanSearch != null) {
                String pattern = "%" + cleanSearch + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("ticketKey")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        String safeSort = switch (sortBy == null ? "" : sortBy) {
            case "slaDueAt", "priority", "status", "updatedAt", "createdAt" -> sortBy;
            default -> "createdAt";
        };
        Sort.Direction dir = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 50), Sort.by(dir, safeSort));

        Page<Ticket> result = ticketRepository.findAll(spec, pageable);
        List<TicketResponse> items = result.getContent().stream().map(this::toResponse).toList();
        return new PageResponse<>(items, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional
    public TicketResponse create(CreateTicketRequest request, UserPrincipal principal) {
        User requester = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
        Category category = categoryService.getEntity(request.categoryId());

        Ticket ticket = new Ticket();
        ticket.setTicketKey("HD-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase(Locale.ROOT));
        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setPriority(request.priority());
        ticket.setCategory(category);
        ticket.setRequester(requester);
        ticket.setSlaDueAt(computeSlaDueAt(category.getSlaHours(), request.priority()));
        return toResponse(ticketRepository.save(ticket));
    }

    public TicketResponse getById(Long ticketId, UserPrincipal principal) {
        Ticket ticket = requireReadableTicket(ticketId, principal);
        return toResponse(ticket);
    }

    @Transactional
    public TicketResponse updateStatus(Long ticketId, TicketStatus nextStatus, UserPrincipal principal) {
        Ticket ticket = requireReadableTicket(ticketId, principal);
        if (!principal.isStaff()) {
            if (nextStatus != TicketStatus.CLOSED && nextStatus != TicketStatus.OPEN) {
                throw new AccessDeniedException("Seul un technicien ou administrateur peut définir ce statut");
            }
        }
        ticket.setStatus(nextStatus);
        if (nextStatus == TicketStatus.RESOLVED || nextStatus == TicketStatus.CLOSED) {
            if (ticket.getResolvedAt() == null) {
                ticket.setResolvedAt(Instant.now());
            }
        } else {
            ticket.setResolvedAt(null);
        }
        ticket.setUpdatedAt(Instant.now());
        return toResponse(ticketRepository.save(ticket));
    }

    @Transactional
    public TicketResponse updatePriority(Long ticketId, TicketPriority nextPriority, UserPrincipal principal) {
        if (!principal.isStaff()) {
            throw new AccessDeniedException("Seul le support IT peut modifier la priorité");
        }
        Ticket ticket = requireTicket(ticketId);
        ticket.setPriority(nextPriority);
        ticket.setUpdatedAt(Instant.now());
        return toResponse(ticketRepository.save(ticket));
    }

    @Transactional
    public TicketResponse assign(Long ticketId, Long assigneeId, UserPrincipal principal) {
        if (!principal.isStaff()) {
            throw new AccessDeniedException("Seul le support IT peut assigner un ticket");
        }
        Ticket ticket = requireTicket(ticketId);
        if (assigneeId == null) {
            ticket.setAssignee(null);
        } else {
            User agent = userRepository.findById(assigneeId)
                    .orElseThrow(() -> new ResourceNotFoundException("Technicien introuvable : " + assigneeId));
            if (agent.getRole() == Role.EMPLOYEE || !agent.isEnabled()) {
                throw new BadRequestException("Le ticket doit être assigné à un agent ou administrateur actif");
            }
            ticket.setAssignee(agent);
            if (ticket.getStatus() == TicketStatus.OPEN) {
                ticket.setStatus(TicketStatus.IN_PROGRESS);
            }
        }
        ticket.setUpdatedAt(Instant.now());
        return toResponse(ticketRepository.save(ticket));
    }

    public List<CommentResponse> listComments(Long ticketId, UserPrincipal principal) {
        requireReadableTicket(ticketId, principal);
        List<TicketComment> comments = principal.isStaff()
                ? commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId)
                : commentRepository.findByTicketIdAndInternalNoteFalseOrderByCreatedAtAsc(ticketId);
        return comments.stream().map(this::toCommentResponse).toList();
    }

    @Transactional
    public CommentResponse addComment(Long ticketId, CreateCommentRequest request, UserPrincipal principal) {
        Ticket ticket = requireReadableTicket(ticketId, principal);
        boolean internal = request.internalNote();
        if (internal && !principal.isStaff()) {
            throw new AccessDeniedException("Seul le support IT peut publier une note interne");
        }
        User author = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
        TicketComment comment = commentRepository.save(
                new TicketComment(ticket, author, request.content().trim(), internal)
        );
        ticket.setUpdatedAt(Instant.now());
        ticketRepository.save(ticket);
        return toCommentResponse(comment);
    }

    public Ticket requireReadableTicket(Long ticketId, UserPrincipal principal) {
        Ticket ticket = requireTicket(ticketId);
        if (!principal.isStaff() && !ticket.getRequester().getId().equals(principal.getId())) {
            throw new AccessDeniedException("Vous n'avez pas accès à ce ticket");
        }
        return ticket;
    }

    public Ticket requireTicket(Long ticketId) {
        return ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket introuvable : " + ticketId));
    }

    private Instant computeSlaDueAt(int categorySlaHours, TicketPriority priority) {
        double multiplier = switch (priority) {
            case CRITICAL -> 0.5;
            case HIGH -> 0.75;
            case MEDIUM -> 1.0;
            case LOW -> 1.5;
        };
        long hours = Math.max(1L, Math.round(categorySlaHours * multiplier));
        return Instant.now().plus(hours, ChronoUnit.HOURS);
    }

    public TicketResponse toResponse(Ticket t) {
        boolean breached = t.getStatus() != TicketStatus.RESOLVED
                && t.getStatus() != TicketStatus.CLOSED
                && t.getSlaDueAt().isBefore(Instant.now());
        return new TicketResponse(
                t.getId(),
                t.getTicketKey(),
                t.getTitle(),
                t.getDescription(),
                t.getStatus(),
                t.getPriority(),
                t.getCategory().getId(),
                t.getCategory().getName(),
                t.getCategory().getCode(),
                t.getCategory().getSlaHours(),
                AuthService.toSummary(t.getRequester()),
                AuthService.toSummary(t.getAssignee()),
                t.getSlaDueAt(),
                breached,
                t.getResolvedAt(),
                t.getCreatedAt(),
                t.getUpdatedAt()
        );
    }

    private CommentResponse toCommentResponse(TicketComment c) {
        return new CommentResponse(
                c.getId(),
                c.getTicket().getId(),
                c.getContent(),
                c.isInternalNote(),
                AuthService.toSummary(c.getAuthor()),
                c.getCreatedAt()
        );
    }
}
