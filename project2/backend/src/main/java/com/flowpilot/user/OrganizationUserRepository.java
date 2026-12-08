package com.flowpilot.user;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrganizationUserRepository extends JpaRepository<OrganizationUser, String> {
    Optional<OrganizationUser> findByEmail(String email);

    boolean existsByEmail(String email);
}
