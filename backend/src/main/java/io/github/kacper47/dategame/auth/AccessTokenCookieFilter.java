package io.github.kacper47.dategame.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;
import org.springframework.http.HttpHeaders;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

/**
 * Turns the browser's {@link AuthCookies#ACCESS_TOKEN} cookie into an "Authorization: Bearer" header,
 * so the standard JWT resource server can check it.
 * <p>
 * It runs right after the CSRF filter on purpose. Spring Security skips the CSRF check for requests
 * that carry a bearer token (they cannot come from another site). If the cookie were read as a bearer
 * token earlier, that rule would also switch off the CSRF check for the cookie, which a browser sends
 * by itself.
 * <p>
 * On public endpoints the cookie is ignored: an old cookie (expired token, changed secret) must not
 * turn the login request into a 401.
 */
class AccessTokenCookieFilter extends OncePerRequestFilter {

    private final RequestMatcher publicEndpoints;

    AccessTokenCookieFilter(RequestMatcher publicEndpoints) {
        this.publicEndpoints = publicEndpoints;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Cookie cookie = WebUtils.getCookie(request, AuthCookies.ACCESS_TOKEN);
        boolean useCookie = cookie != null && !cookie.getValue().isBlank()
                && request.getHeader(HttpHeaders.AUTHORIZATION) == null
                && !publicEndpoints.matches(request);
        chain.doFilter(useCookie ? new BearerHeaderRequest(request, cookie.getValue()) : request, response);
    }

    private static final class BearerHeaderRequest extends HttpServletRequestWrapper {

        private final String authorization;

        BearerHeaderRequest(HttpServletRequest request, String token) {
            super(request);
            this.authorization = "Bearer " + token;
        }

        @Override
        public String getHeader(String name) {
            return HttpHeaders.AUTHORIZATION.equalsIgnoreCase(name) ? authorization : super.getHeader(name);
        }

        @Override
        public Enumeration<String> getHeaders(String name) {
            return HttpHeaders.AUTHORIZATION.equalsIgnoreCase(name)
                    ? Collections.enumeration(java.util.List.of(authorization))
                    : super.getHeaders(name);
        }
    }
}
