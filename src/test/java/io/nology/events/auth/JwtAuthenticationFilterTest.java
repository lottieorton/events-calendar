package io.nology.events.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import io.nology.events.user.UserService;
import io.nology.events.user.entities.User;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.Cookie;

@ExtendWith(MockitoExtension.class)
public class JwtAuthenticationFilterTest {

    @Mock
    private JwtService jwtService;

    @Mock
    private UserService userService;

    @Mock
    private FilterChain filterChain;

    private JwtAuthenticationFilter filter;

    @BeforeEach
    public void setUp() {
        SecurityContextHolder.clearContext();
        JwtProperties props = new JwtProperties(
            "test-jwt-secret-key-that-is-at-least-32-bytes-long-123456",
            86400000L,
            "access_token",
            false
        );
        this.filter = new JwtAuthenticationFilter(this.jwtService, props, this.userService);
    }

    @AfterEach
    public void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    public void doFilterInternal_ValidAuthCookie_SetsUserInSecurityContext() throws Exception {
        User user = new User("alice@example.com", "Alice", "Smith", "hashed-pw");
        user.setId(7L);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("access_token", "valid-cookie-jwt"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("valid-cookie-jwt")).thenReturn(Optional.of(7L));
        when(this.userService.findById(7L)).thenReturn(Optional.of(user));

        this.filter.doFilterInternal(request, response, this.filterChain);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        assertEquals(user, auth.getPrincipal());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_ValidBearerHeader_SetsUserInSecurityContext() throws Exception {
        User user = new User("alice@example.com", "Alice", "Smith", "hashed-pw");
        user.setId(7L);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer valid-bearer-jwt");
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("valid-bearer-jwt")).thenReturn(Optional.of(7L));
        when(this.userService.findById(7L)).thenReturn(Optional.of(user));

        this.filter.doFilterInternal(request, response, this.filterChain);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        assertEquals(user, auth.getPrincipal());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_BothBearerAndCookiePresent_PrefersBearerHeader() throws Exception {
        User bearerUser = new User("bearer@example.com", "Bearer", "User", "hashed-pw");
        bearerUser.setId(99L);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer bearer-jwt");
        request.setCookies(new Cookie("access_token", "cookie-jwt"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("bearer-jwt")).thenReturn(Optional.of(99L));
        when(this.userService.findById(99L)).thenReturn(Optional.of(bearerUser));

        this.filter.doFilterInternal(request, response, this.filterChain);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        assertEquals(bearerUser, auth.getPrincipal());
        verify(this.jwtService, never()).extractUserId("cookie-jwt");
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_BearerPrefixWithBlankTokenAndNoCookie_LeavesSecurityContextEmpty() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer    ");
        MockHttpServletResponse response = new MockHttpServletResponse();

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.jwtService, never()).extractUserId(anyString());
        verify(this.userService, never()).findById(anyLong());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_BearerPrefixWithBlankTokenAndValidCookie_FallsBackToCookie() throws Exception {
        User cookieUser = new User("cookie@example.com", "Cookie", "User", "hashed-pw");
        cookieUser.setId(15L);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer   ");
        request.setCookies(new Cookie("access_token", "valid-cookie-jwt"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("valid-cookie-jwt")).thenReturn(Optional.of(15L));
        when(this.userService.findById(15L)).thenReturn(Optional.of(cookieUser));

        this.filter.doFilterInternal(request, response, this.filterChain);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        assertEquals(cookieUser, auth.getPrincipal());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_NonBearerAuthorizationHeader_LeavesSecurityContextEmpty() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(HttpHeaders.AUTHORIZATION, "Basic dXNlcjpwYXNz");
        MockHttpServletResponse response = new MockHttpServletResponse();

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.jwtService, never()).extractUserId(anyString());
        verify(this.userService, never()).findById(anyLong());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_NonBearerAuthorizationHeaderWithValidCookie_FallsBackToCookie() throws Exception {
        User cookieUser = new User("cookie@example.com", "Cookie", "User", "hashed-pw");
        cookieUser.setId(15L);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader(HttpHeaders.AUTHORIZATION, "Basic dXNlcjpwYXNz");
        request.setCookies(new Cookie("access_token", "valid-cookie-jwt"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("valid-cookie-jwt")).thenReturn(Optional.of(15L));
        when(this.userService.findById(15L)).thenReturn(Optional.of(cookieUser));

        this.filter.doFilterInternal(request, response, this.filterChain);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        assertEquals(cookieUser, auth.getPrincipal());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_OnlyUnrelatedCookiesPresent_LeavesSecurityContextEmpty() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("theme", "dark"), new Cookie("locale", "en-AU"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.jwtService, never()).extractUserId(anyString());
        verify(this.userService, never()).findById(anyLong());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_MultipleCookiesPresent_ExtractsMatchingAuthCookie() throws Exception {
        User user = new User("alice@example.com", "Alice", "Smith", "hashed-pw");
        user.setId(7L);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("theme", "dark"), new Cookie("access_token", "valid-cookie-jwt"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("valid-cookie-jwt")).thenReturn(Optional.of(7L));
        when(this.userService.findById(7L)).thenReturn(Optional.of(user));

        this.filter.doFilterInternal(request, response, this.filterChain);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        assertEquals(user, auth.getPrincipal());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_BlankAuthCookieValue_LeavesSecurityContextEmpty() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("access_token", "   "));
        MockHttpServletResponse response = new MockHttpServletResponse();

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.jwtService, never()).extractUserId(anyString());
        verify(this.userService, never()).findById(anyLong());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_NullAuthCookieValue_LeavesSecurityContextEmpty() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("access_token", null));
        MockHttpServletResponse response = new MockHttpServletResponse();

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.jwtService, never()).extractUserId(anyString());
        verify(this.userService, never()).findById(anyLong());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_NoTokenPresent_LeavesSecurityContextEmptyAndContinuesChain() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.jwtService, never()).extractUserId(anyString());
        verify(this.userService, never()).findById(anyLong());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_InvalidOrExpiredToken_LeavesSecurityContextEmptyAndContinuesChain() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("access_token", "expired-or-invalid-jwt"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("expired-or-invalid-jwt")).thenReturn(Optional.empty());

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.userService, never()).findById(anyLong());
        verify(this.filterChain).doFilter(request, response);
    }

    @Test
    public void doFilterInternal_ValidTokenForNonExistentUser_LeavesSecurityContextEmptyAndContinuesChain() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("access_token", "valid-jwt-deleted-user"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        when(this.jwtService.extractUserId("valid-jwt-deleted-user")).thenReturn(Optional.of(404L));
        when(this.userService.findById(404L)).thenReturn(Optional.empty());

        this.filter.doFilterInternal(request, response, this.filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(this.filterChain).doFilter(request, response);
    }
}
