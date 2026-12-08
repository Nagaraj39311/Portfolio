package com.flowpilot.auth;

import com.flowpilot.organization.Organization;
import com.flowpilot.organization.OrganizationRepository;
import com.flowpilot.security.FlowPilotPrincipal;
import com.flowpilot.user.OrganizationUser;
import com.flowpilot.user.OrganizationUserRepository;
import com.flowpilot.user.UserRole;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final OrganizationRepository organizationRepository;
    private final OrganizationUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            OrganizationRepository organizationRepository,
            OrganizationUserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyRegisteredException();
        }
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Password must be no more than 72 UTF-8 bytes.");
        }

        Organization organization = organizationRepository.save(new Organization(request.organizationName().trim()));
        OrganizationUser user = new OrganizationUser(
                organization,
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password()),
                UserRole.ADMIN);
        try {
            return AuthResponse.from(FlowPilotPrincipal.from(userRepository.save(user)));
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyRegisteredException();
        }
    }

    public AuthResponse currentUser(FlowPilotPrincipal principal) {
        return AuthResponse.from(principal);
    }

    public record AuthResponse(
            String id,
            String organizationId,
            String name,
            String email,
            UserRole role) {
        static AuthResponse from(FlowPilotPrincipal principal) {
            return new AuthResponse(
                    principal.id(),
                    principal.organizationId(),
                    principal.name(),
                    principal.email(),
                    principal.role());
        }
    }
}
