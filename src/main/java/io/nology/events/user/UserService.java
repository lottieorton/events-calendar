package io.nology.events.user;

import java.util.Optional;

import org.springframework.stereotype.Service;

import io.nology.events.user.entities.User;

@Service
public class UserService {
    private final UserRepository repo;

    public UserService(UserRepository repo) {
        this.repo = repo;
    }

    public Optional<User> findById(Long id) {
        return this.repo.findById(id);
    }

    public Optional<User> findByEmail(String email) {
        return this.repo.findByEmail(email);
    }

    public boolean existsByEmail(String email) {
        return this.repo.existsByEmail(email);
    }

    public User save(User user) {
        return this.repo.saveAndFlush(user);
    }
}
