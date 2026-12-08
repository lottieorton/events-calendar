package io.nology.events.user.dtos;

import io.nology.events.user.entities.User;

public record UserResponse(Long id, String email, String firstName, String lastName) {
    public static UserResponse of(User user) {
        return new UserResponse(
            user.getId(),
            user.getEmail(),
            user.getFirstName(),
            user.getLastName()
        );
    }
}
