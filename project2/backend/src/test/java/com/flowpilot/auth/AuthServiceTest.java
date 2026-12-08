package com.flowpilot.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.flowpilot.organization.Organization;
import com.flowpilot.organization.OrganizationRepository;
import com.flowpilot.user.OrganizationUser;
import com.flowpilot.user.OrganizationUserRepository;
import com.flowpilot.user.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    private OrganizationRepository organizationRepository;
    @Mock
    private OrganizationUserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(organizationRepository, userRepository, passwordEncoder);
    }

    @Test
    void registerCreatesAnAdminInANewOrganizationAndStoresOnlyThePasswordHash() {
        RegisterRequest request = new RegisterRequest(
                "  Ada Lovelace ", "ADA@example.com", "correct horse battery staple", "  Analytical Engines ");
        when(userRepository.existsByEmail("ada@example.com")).thenReturn(false);
        when(organizationRepository.save(any(Organization.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordEncoder.encode(request.password())).thenReturn("$2a$12$encoded");
        when(userRepository.save(any(OrganizationUser.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AuthService.AuthResponse response = authService.register(request);

        ArgumentCaptor<OrganizationUser> userCaptor = ArgumentCaptor.forClass(OrganizationUser.class);
        verify(userRepository).save(userCaptor.capture());
        OrganizationUser savedUser = userCaptor.getValue();
        assertThat(response.role()).isEqualTo(UserRole.ADMIN);
        assertThat(response.email()).isEqualTo("ada@example.com");
        assertThat(response.organizationId()).isEqualTo(savedUser.getOrganization().getId());
        assertThat(savedUser.getPasswordHash()).isEqualTo("$2a$12$encoded");
        assertThat(savedUser.getPasswordHash()).isNotEqualTo(request.password());
        assertThat(savedUser.getOrganization().getName()).isEqualTo("Analytical Engines");
    }

    @Test
    void registerRejectsAnExistingEmailWithoutCreatingAnotherOrganization() {
        when(userRepository.existsByEmail("ada@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(new RegisterRequest(
                "Ada Lovelace", "ada@example.com", "correct horse battery staple", "Analytical Engines")))
                .isInstanceOf(EmailAlreadyRegisteredException.class);

        verify(organizationRepository, never()).save(any());
        verify(userRepository, never()).save(any());
    }
}
