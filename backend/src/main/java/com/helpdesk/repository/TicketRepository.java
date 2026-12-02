package com.helpdesk.repository;

import com.helpdesk.entity.Ticket;
import com.helpdesk.entity.TicketPriority;
import com.helpdesk.entity.TicketStatus;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TicketRepository extends JpaRepository<Ticket, Long>, JpaSpecificationExecutor<Ticket> {

    boolean existsByCategoryId(Long categoryId);
    long countByStatus(TicketStatus status);
    long countByPriority(TicketPriority priority);
    long countByRequesterId(Long requesterId);
    long countByRequesterIdAndStatus(Long requesterId, TicketStatus status);

    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.status NOT IN ('RESOLVED', 'CLOSED') AND t.slaDueAt < :now")
    long countSlaBreached(@Param("now") Instant now);

    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.requester.id = :requesterId AND t.status NOT IN ('RESOLVED', 'CLOSED') AND t.slaDueAt < :now")
    long countSlaBreachedForRequester(@Param("requesterId") Long requesterId, @Param("now") Instant now);

    List<Ticket> findTop6ByOrderByCreatedAtDesc();
    List<Ticket> findTop6ByRequesterIdOrderByCreatedAtDesc(Long requesterId);
}
