package io.nology.events.user.factory;

import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.github.javafaker.Faker;

import io.nology.events.user.UserRepository;
import io.nology.events.user.entities.User;

@Component
@Profile("test")
public class UserTestFactory {

    public static final String DEFAULT_PASSWORD = "password123";

    private final UserRepository repo;
    private final Faker faker;
    private final PasswordEncoder passwordEncoder;

    public UserTestFactory(UserRepository repo, Faker faker, PasswordEncoder passwordEncoder) {
        this.repo = repo;
        this.faker = faker;
        this.passwordEncoder = passwordEncoder;
    }

    public long count() {
        return this.repo.count();
    }

    public User build(UserTestFactoryOptions opts) {
        String email = opts.email != null
            ? opts.email.trim().toLowerCase()
            : faker.internet().emailAddress().toLowerCase();
        String firstName = opts.firstName != null ? opts.firstName : faker.name().firstName();
        String lastName = opts.lastName != null ? opts.lastName : faker.name().lastName();
        String rawPassword = opts.password != null ? opts.password : DEFAULT_PASSWORD;

        return new User(email, firstName, lastName, this.passwordEncoder.encode(rawPassword));
    }

    public User build() {
        return build(emptyOpts());
    }

    public User create(UserTestFactoryOptions opts) {
        User user = this.build(opts);
        return this.repo.saveAndFlush(user);
    }

    public User create() {
        return create(emptyOpts());
    }

    private UserTestFactoryOptions emptyOpts() {
        return UserTestFactoryOptions.builder().build();
    }
}
