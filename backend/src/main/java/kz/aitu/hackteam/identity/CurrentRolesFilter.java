package kz.aitu.hackteam.identity;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Reloads the signed-in user on every request. The session keeps the roles from the moment of login,
 * so without this a revoked role would stay usable until the user signs out.
 */
public class CurrentRolesFilter extends OncePerRequestFilter {

    private final UserRepository users;

    public CurrentRolesFilter(UserRepository users) {
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof AccountPrincipal principal) {
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            users.findById(principal.getId()).map(AccountPrincipal::new).ifPresent(current -> {
                current.eraseCredentials();
                context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                        current, null, current.getAuthorities()));
            });
            SecurityContextHolder.setContext(context);
        }
        chain.doFilter(request, response);
    }
}
