package com.helpdesk.service;

import com.helpdesk.dto.AuthDtos.UserSummary;
import com.helpdesk.dto.UserDtos.CreateUserRequest;
import com.helpdesk.dto.UserDtos.UpdateUserRequest;
import com.helpdesk.entity.Role;
import com.helpdesk.entity.User;
import com.helpdesk.exception.BadRequestException;
import com.helpdesk.exception.ConflictException;
import com.helpdesk.exception.ResourceNotFoundException;
import com.helpdesk.repository.UserRepository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserSummary> listAgents() {
        return userRepository.findByRoleInAndEnabledTrueOrderByFullNameAsc(List.of(Role.AGENT, Role.ADMIN))
                .stream()
                .map(AuthService::toSummary)
                .toList();
    }

    public List<UserSummary> listAll() {
        return userRepository.findAll(Sort.by(Sort.Direction.ASC, "fullName"))
                .stream()
                .map(AuthService::toSummary)
                .toList();
    }

    @Transactional
    public UserSummary create(CreateUserRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Un utilisateur avec cet email existe déjà");
        }
        User user = new User(
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password()),
                request.role(),
                request.department().trim()
        );
        return AuthService.toSummary(userRepository.save(user));
    }

    @Transactional
    public UserSummary update(Long id, UpdateUserRequest request, Long actorId) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable : " + id));
        if (user.getId().equals(actorId)) {
            if (request.role() != Role.ADMIN) {
                throw new BadRequestException("Vous ne pouvez pas retirer votre propre rôle administrateur");
            }
            if (!request.enabled()) {
                throw new BadRequestException("Vous ne pouvez pas désactiver votre propre compte");
            }
        }
        user.setFullName(request.fullName().trim());
        user.setRole(request.role());
        user.setDepartment(request.department().trim());
        user.setEnabled(request.enabled());
        return AuthService.toSummary(userRepository.save(user));
    }
}
