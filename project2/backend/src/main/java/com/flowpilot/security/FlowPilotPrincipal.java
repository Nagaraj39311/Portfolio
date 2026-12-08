package com.flowpilot.security;

import com.flowpilot.user.OrganizationUser;
import com.flowpilot.user.UserRole;
import java.util.Collection;
import java.util.List;
import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public final class FlowPilotPrincipal implements UserDetails, CredentialsContainer {
    private final String id;
    private final String organizationId;
    private final String name;
    private final String email;
    private final UserRole role;
    private final boolean enabled;
    private String passwordHash;

    public FlowPilotPrincipal(
            String id,
            String organizationId,
            String name,
            String email,
            String passwordHash,
            UserRole role,
            boolean enabled) {
        this.id = id;
        this.organizationId = organizationId;
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.enabled = enabled;
    }

    public static FlowPilotPrincipal from(OrganizationUser user) {
        return new FlowPilotPrincipal(
                user.getId(),
                user.getOrganization().getId(),
                user.getName(),
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.isEnabled());
    }

    public String id() {
        return id;
    }

    public String organizationId() {
        return organizationId;
    }

    public String name() {
        return name;
    }

    public String email() {
        return email;
    }

    public UserRole role() {
        return role;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public void eraseCredentials() {
        passwordHash = null;
    }
}
