package com.flowpilot.organization;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.flowpilot.security.FlowPilotPrincipal;
import com.flowpilot.user.UserRole;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrganizationServiceTest {
    @Mock
    private OrganizationRepository organizationRepository;

    @Test
    void organizationLookupUsesOnlyTheAuthenticatedPrincipalOrganization() {
        Organization ownOrganization = new Organization("Analytical Engines");
        FlowPilotPrincipal principal = new FlowPilotPrincipal(
                "user-1", ownOrganization.getId(), "Ada", "ada@example.com", null, UserRole.ADMIN, true);
        when(organizationRepository.findById(principal.organizationId())).thenReturn(Optional.of(ownOrganization));

        OrganizationService.OrganizationResponse response =
                new OrganizationService(organizationRepository).getCurrentOrganization(principal);

        assertThat(response.id()).isEqualTo(ownOrganization.getId());
        assertThat(response.name()).isEqualTo("Analytical Engines");
        verify(organizationRepository).findById(principal.organizationId());
    }
}
