package com.helpdesk.bootstrap;

import com.helpdesk.entity.*;
import com.helpdesk.repository.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final TicketRepository ticketRepository;
    private final TicketCommentRepository commentRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            TicketRepository ticketRepository,
            TicketCommentRepository commentRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.ticketRepository = ticketRepository;
        this.commentRepository = commentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        User admin = userRepository.save(new User(
                "Nadia El Fassi",
                "admin@helpdesk.local",
                passwordEncoder.encode("Admin@2026"),
                Role.ADMIN,
                "Direction SI"
        ));
        User agent1 = userRepository.save(new User(
                "Youssef Amrani",
                "agent@helpdesk.local",
                passwordEncoder.encode("Agent@2026"),
                Role.AGENT,
                "Support N2"
        ));
        User agent2 = userRepository.save(new User(
                "Karim Idrissi",
                "karim@helpdesk.local",
                passwordEncoder.encode("Agent@2026"),
                Role.AGENT,
                "Réseau & Sécurité"
        ));
        User employee = userRepository.save(new User(
                "Salma Benali",
                "employe@helpdesk.local",
                passwordEncoder.encode("Employe@2026"),
                Role.EMPLOYEE,
                "Finance"
        ));

        Category network = categoryRepository.save(new Category("Réseau & VPN", "NET", "Connectivité Wi-Fi, VPN SSL et pare-feu", 4));
        Category hardware = categoryRepository.save(new Category("Matériel & Poste", "HW", "Postes de travail, écrans et périphériques", 8));
        Category iam = categoryRepository.save(new Category("Accès & Identité", "IAM", "Comptes Active Directory, SSO et habilitations", 2));
        Category software = categoryRepository.save(new Category("Logiciels & Messagerie", "APP", "Suite bureautique, ERP et messagerie", 6));
        Category security = categoryRepository.save(new Category("Sécurité & Incidents", "SEC", "Alertes EDR, phishing et incidents critiques", 1));

        Instant now = Instant.now();

        Ticket t1 = createTicket("HD-1001", "Coupure VPN SSL sur le site Finance",
                "Impossible d'établir le tunnel VPN depuis 08h30 avec erreur TLS handshake timeout.",
                TicketStatus.IN_PROGRESS, TicketPriority.CRITICAL, network, employee, agent2,
                now.plus(2, ChronoUnit.HOURS), null);

        Ticket t2 = createTicket("HD-1002", "Demande d'accès ERP module comptabilité",
                "Besoin des droits en lecture/écriture sur le module facturation pour la clôture mensuelle.",
                TicketStatus.OPEN, TicketPriority.HIGH, iam, employee, null,
                now.minus(1, ChronoUnit.HOURS), null);

        Ticket t3 = createTicket("HD-1003", "Remplacement batterie ordinateur portable",
                "La batterie ne tient plus que 20 minutes sur secteur débranché (Dell Latitude 5440).",
                TicketStatus.WAITING_USER, TicketPriority.MEDIUM, hardware, employee, agent1,
                now.plus(6, ChronoUnit.HOURS), null);

        Ticket t4 = createTicket("HD-1004", "Synchronisation Outlook bloquée sur macOS",
                "Les nouveaux e-mails n'apparaissent plus depuis la mise à jour de sécurité de lundi.",
                TicketStatus.RESOLVED, TicketPriority.LOW, software, employee, agent1,
                now.plus(5, ChronoUnit.HOURS), now.minus(3, ChronoUnit.HOURS));

        Ticket t5 = createTicket("HD-1005", "Alerte phishing détectée boîte direction",
                "Mail suspect usurpant le domaine partenaire reçu par 3 collaborateurs.",
                TicketStatus.CLOSED, TicketPriority.CRITICAL, security, admin, agent2,
                now.minus(12, ChronoUnit.HOURS), now.minus(13, ChronoUnit.HOURS));

        Ticket t6 = createTicket("HD-1006", "Installation suite Docker Desktop développeur",
                "Autorisation administrative requise pour installer l'environnement conteneurisé.",
                TicketStatus.OPEN, TicketPriority.MEDIUM, software, admin, null,
                now.plus(5, ChronoUnit.HOURS), null);

        List<Ticket> saved = ticketRepository.saveAll(List.of(t1, t2, t3, t4, t5, t6));

        commentRepository.saveAll(List.of(
                new TicketComment(saved.get(0), agent2, "Diagnostic en cours sur la passerelle VPN principale, renouvellement du certificat initié.", false),
                new TicketComment(saved.get(0), agent2, "Note interne : bascule prévue sur le nœud secondaire si latence > 200ms.", true),
                new TicketComment(saved.get(2), agent1, "Nous avons commandé la batterie. Merci de confirmer votre disponibilité jeudi matin pour le remplacement.", false)
        ));
    }

    private Ticket createTicket(
            String key,
            String title,
            String desc,
            TicketStatus status,
            TicketPriority priority,
            Category cat,
            User requester,
            User assignee,
            Instant slaDueAt,
            Instant resolvedAt
    ) {
        Ticket t = new Ticket();
        t.setTicketKey(key);
        t.setTitle(title);
        t.setDescription(desc);
        t.setStatus(status);
        t.setPriority(priority);
        t.setCategory(cat);
        t.setRequester(requester);
        t.setAssignee(assignee);
        t.setSlaDueAt(slaDueAt);
        t.setResolvedAt(resolvedAt);
        return t;
    }
}
