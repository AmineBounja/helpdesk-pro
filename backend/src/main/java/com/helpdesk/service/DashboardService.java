package com.helpdesk.service;

import com.helpdesk.dto.DashboardDtos.DashboardResponse;
import com.helpdesk.dto.TicketDtos.TicketResponse;
import com.helpdesk.entity.Ticket;
import com.helpdesk.entity.TicketPriority;
import com.helpdesk.entity.TicketStatus;
import com.helpdesk.repository.TicketRepository;
import com.helpdesk.security.UserPrincipal;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final TicketRepository ticketRepository;
    private final TicketService ticketService;

    public DashboardService(TicketRepository ticketRepository, TicketService ticketService) {
        this.ticketRepository = ticketRepository;
        this.ticketService = ticketService;
    }

    public DashboardResponse getSummary(UserPrincipal principal) {
        Instant now = Instant.now();
        if (!principal.isStaff()) {
            long total = ticketRepository.countByRequesterId(principal.getId());
            long open = ticketRepository.countByRequesterIdAndStatus(principal.getId(), TicketStatus.OPEN);
            long inProgress = ticketRepository.countByRequesterIdAndStatus(principal.getId(), TicketStatus.IN_PROGRESS);
            long waiting = ticketRepository.countByRequesterIdAndStatus(principal.getId(), TicketStatus.WAITING_USER);
            long resolved = ticketRepository.countByRequesterIdAndStatus(principal.getId(), TicketStatus.RESOLVED);
            long closed = ticketRepository.countByRequesterIdAndStatus(principal.getId(), TicketStatus.CLOSED);
            long breached = ticketRepository.countSlaBreachedForRequester(principal.getId(), now);
            int compliance = total == 0 ? 100 : (int) Math.max(0, Math.round(((double) (total - breached) / total) * 100));

            Map<String, Long> byStatus = new LinkedHashMap<>();
            byStatus.put("OPEN", open);
            byStatus.put("IN_PROGRESS", inProgress);
            byStatus.put("WAITING_USER", waiting);
            byStatus.put("RESOLVED", resolved);
            byStatus.put("CLOSED", closed);

            Map<String, Long> byPriority = new LinkedHashMap<>();
            List<Ticket> recent = ticketRepository.findTop6ByRequesterIdOrderByCreatedAtDesc(principal.getId());
            for (TicketPriority p : TicketPriority.values()) {
                byPriority.put(p.name(), recent.stream().filter(t -> t.getPriority() == p).count());
            }

            List<TicketResponse> recentResponses = recent.stream().map(ticketService::toResponse).toList();
            return new DashboardResponse(total, open, inProgress, waiting, resolved, closed, breached, compliance, byStatus, byPriority, recentResponses);
        }

        long total = ticketRepository.count();
        long open = ticketRepository.countByStatus(TicketStatus.OPEN);
        long inProgress = ticketRepository.countByStatus(TicketStatus.IN_PROGRESS);
        long waiting = ticketRepository.countByStatus(TicketStatus.WAITING_USER);
        long resolved = ticketRepository.countByStatus(TicketStatus.RESOLVED);
        long closed = ticketRepository.countByStatus(TicketStatus.CLOSED);
        long breached = ticketRepository.countSlaBreached(now);
        int compliance = total == 0 ? 100 : (int) Math.max(0, Math.round(((double) (total - breached) / total) * 100));

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (TicketStatus s : TicketStatus.values()) {
            byStatus.put(s.name(), ticketRepository.countByStatus(s));
        }

        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (TicketPriority p : TicketPriority.values()) {
            byPriority.put(p.name(), ticketRepository.countByPriority(p));
        }

        List<TicketResponse> recent = ticketRepository.findTop6ByOrderByCreatedAtDesc()
                .stream()
                .map(ticketService::toResponse)
                .toList();

        return new DashboardResponse(total, open, inProgress, waiting, resolved, closed, breached, compliance, byStatus, byPriority, recent);
    }
}
