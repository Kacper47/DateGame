package io.github.kacper47.dategame.auth;

import io.github.kacper47.dategame.common.ApiException;
import io.github.kacper47.dategame.user.Role;
import io.github.kacper47.dategame.user.User;
import io.github.kacper47.dategame.user.UserRepository;
import io.github.kacper47.dategame.user.UserResponse;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    /** BCrypt only looks at the first 72 bytes; longer input is rejected by the encoder. */
    private static final int BCRYPT_MAX_BYTES = 72;
    private static final String INVALID_CREDENTIALS = "Invalid username or password";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final Clock clock;
    /** Compared against when the user does not exist, so both cases take about the same time. */
    private final String dummyHash;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       TokenService tokenService, Clock clock) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
        this.clock = clock;
        this.dummyHash = passwordEncoder.encode("dummy-password-for-timing");
    }

    /** Creates the account and logs the player in straight away. */
    @Transactional
    public LoginResult register(RegisterRequest request) {
        if (!fitsBcrypt(request.password())) {
            throw ApiException.badRequest("Password is too long");
        }
        if (userRepository.existsByUsernameIgnoreCase(request.username())) {
            throw ApiException.conflict("Username is already taken");
        }
        User user = new User(request.username(), passwordEncoder.encode(request.password()),
                Role.USER, clock.instant());
        try {
            User saved = userRepository.saveAndFlush(user);
            return new LoginResult(UserResponse.from(saved), tokenService.issueFor(saved));
        } catch (DataIntegrityViolationException e) {
            // two registrations with the same name at the same moment: the unique index decides
            throw ApiException.conflict("Username is already taken");
        }
    }

    /** Checks the credentials and returns the player together with a fresh access token. */
    @Transactional(readOnly = true)
    public LoginResult login(LoginRequest request) {
        Optional<User> user = userRepository.findByUsernameIgnoreCase(request.username());
        boolean passwordOk = fitsBcrypt(request.password())
                && passwordEncoder.matches(request.password(), user.map(User::getPasswordHash).orElse(dummyHash));
        if (user.isEmpty() || !passwordOk) {
            throw ApiException.unauthorized(INVALID_CREDENTIALS);
        }
        return new LoginResult(UserResponse.from(user.get()), tokenService.issueFor(user.get()));
    }

    public record LoginResult(UserResponse user, String accessToken) {
    }

    private static boolean fitsBcrypt(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length <= BCRYPT_MAX_BYTES;
    }
}
