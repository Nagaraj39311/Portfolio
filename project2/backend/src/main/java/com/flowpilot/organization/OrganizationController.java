package com.flowpilot.organization;

import com.flowpilot.security.FlowPilotPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/organization")
public class OrganizationController {
    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping
    public OrganizationService.OrganizationResponse getCurrentOrganization(
            @AuthenticationPrincipal FlowPilotPrincipal principal) {
        return organizationService.getCurrentOrganization(principal);
    }
}
