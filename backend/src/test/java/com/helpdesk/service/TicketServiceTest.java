package com.helpdesk.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.helpdesk.dto.TicketDtos.CreateTicketRequest;
import com.helpdesk.dto.TicketDtos.TicketResponse;
import com.helpdesk.entity.Category;
import com.helpdesk.entity.Role;
import com.helpdesk.entity.Ticket;
import com.helpdesk.entity.TicketPriority;
import com.helpdesk.entity.TicketStatus;
import com.helpdesk.entity.User;
import com.helpdesk.repository.TicketCommentRepository;
import com.helpdesk.repository.TicketRepository;
import com.helpdesk.repository.UserRepository;
import com.helpdesk.security.UserPrincipal;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

@ExtendWith(MockitoExtension.class)
class TicketServiceTest {

    @Mock
    private TicketRepository ticketRepository;
    @Mock
    private TicketCommentRepository commentRepository;
    @Mock
    private CategoryService categoryService;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TicketService ticketService;

    @Test
    void createTicketComputesSlaAndInitialOpenStatus() {
        User requester = new User("Salma", "salma@helpdesk.local", "hash", Role.EMPLOYEE, "Finance");
        requester.setId(10L);
        Category category = new Category("Réseau", "NET", "VPN", 4);
        category.setId(1L);

        when(userRepository.findById(10L)).thenReturn(Optional.of(requester));
        when(categoryService.getEntity(1L)).thenReturn(category);
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(inv -> {
            Ticket t = inv.getArgument(0);
            t.setId(99L);
            return t;
        });

        TicketResponse response = ticketService.create(
                new CreateTicketRequest("VPN KO", "Impossible de se connecter", TicketPriority.CRITICAL, 1L),
                new UserPrincipal(requester)
        );

        assertThat(response.status()).isEqualTo(TicketStatus.OPEN);
        assertThat(response.ticketKey()).startsWith("HD-");
        assertThat(response.slaDueAt()).isAfter(response.createdAt());
    }

    @Test
    void employeeCannotAssignTickets() {
        User employee = new User("Salma", "salma@helpdesk.local", "hash", Role.EMPLOYEE, "Finance");
        employee.setId(10L);

        assertThatThrownBy(() -> ticketService.assign(1L, 2L, new UserPrincipal(employee)))
                .isInstanceOf(AccessDeniedException.class);
    }
}
