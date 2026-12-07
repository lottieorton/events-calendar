package io.nology.events.user;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import io.nology.events.user.entities.User;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
