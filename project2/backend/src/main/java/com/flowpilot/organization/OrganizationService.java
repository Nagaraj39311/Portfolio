package com.flowpilot.organization;

import com.flowpilot.security.FlowPilotPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrganizationService {
    private final OrganizationRepository organizationRepository;

    public OrganizationService(OrganizationRepository organizationRepository) {
        this.organizationRepository = organizationRepository;
    }

    @Transactional(readOnly = true)
    public OrganizationResponse getCurrentOrganization(FlowPilotPrincipal principal) {
        Organization organization = organizationRepository.findById(principal.organizationId())
                .orElseThrow(() -> new IllegalStateException("The authenticated user's organization no longer exists."));
        return new OrganizationResponse(organization.getId(), organization.getName());
    }

    public record OrganizationResponse(String id, String name) {
    }
}
