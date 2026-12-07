package io.nology.events.user;

import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import io.nology.events.user.entities.User;

@ExtendWith(MockitoExtension.class)
public class UserServiceTest {

    @Mock
    private UserRepository repo;

    @InjectMocks
    private UserService userService;

    @Test
    public void findById_CallsRepositoryFindById() {
        this.userService.findById(1L);
        verify(this.repo).findById(1L);
    }

    @Test
    public void findByEmail_CallsRepositoryFindByEmail() {
        this.userService.findByEmail("test@example.com");
        verify(this.repo).findByEmail("test@example.com");
    }

    @Test
    public void existsByEmail_CallsRepositoryExistsByEmail() {
        this.userService.existsByEmail("test@example.com");
        verify(this.repo).existsByEmail("test@example.com");
    }

    @Test
    public void save_CallsRepositorySaveAndFlush() {
        User user = new User("test@example.com", "Test", "User", "hash");
        this.userService.save(user);
        verify(this.repo).saveAndFlush(user);
    }
}
