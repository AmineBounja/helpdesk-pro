package com.helpdesk.dto;

import com.helpdesk.dto.TicketDtos.TicketResponse;
import java.util.List;
import java.util.Map;

public final class DashboardDtos {
    private DashboardDtos() {}

    public record DashboardResponse(
            long totalTickets,
            long openTickets,
            long inProgressTickets,
            long waitingUserTickets,
            long resolvedTickets,
            long closedTickets,
            long slaBreachedCount,
            int slaCompliancePercent,
            Map<String, Long> byStatus,
            Map<String, Long> byPriority,
            List<TicketResponse> recentTickets
    ) {}
}
