package com.inovexa.civicquest.controller.auth;

import com.inovexa.civicquest.dto.AuthDTOs;
import com.inovexa.civicquest.entity.MunicipalAuthority;
import com.inovexa.civicquest.entity.NgoOrganization;
import com.inovexa.civicquest.entity.UserAccount;
import com.inovexa.civicquest.entity.enums.UserRole;
import com.inovexa.civicquest.repository.MunicipalAuthorityRepository;
import com.inovexa.civicquest.repository.NgoOrganizationRepository;
import com.inovexa.civicquest.repository.UserAccountRepository;
import com.inovexa.civicquest.security.JwtTokenProvider;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserAccountRepository userRepository;
    private final NgoOrganizationRepository ngoRepository;
    private final MunicipalAuthorityRepository municipalRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    /**
     * Dedicated User Login Portal (/login/user)
     */
    @PostMapping("/login/user")
    public ResponseEntity<AuthDTOs.AuthResponse> loginUser(@Valid @RequestBody AuthDTOs.LoginRequest request) {
        UserAccount user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials or unauthorized citizen portal access."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials.");
        }

        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), UserRole.USER);
        return ResponseEntity.ok(AuthDTOs.AuthResponse.builder()
                .token(token)
                .role("USER")
                .email(user.getEmail())
                .displayName(user.getFullName())
                .build());
    }

    /**
     * Dedicated NGO Login Portal (/login/ngo)
     */
    @PostMapping("/login/ngo")
    public ResponseEntity<AuthDTOs.AuthResponse> loginNgo(@Valid @RequestBody AuthDTOs.LoginRequest request) {
        NgoOrganization ngo = ngoRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials or unauthorized NGO portal access."));

        if (!passwordEncoder.matches(request.getPassword(), ngo.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials.");
        }

        String token = tokenProvider.generateToken(ngo.getId(), ngo.getEmail(), UserRole.NGO);
        return ResponseEntity.ok(AuthDTOs.AuthResponse.builder()
                .token(token)
                .role("NGO")
                .email(ngo.getEmail())
                .displayName(ngo.getOrgName())
                .anonymousReference(ngo.getAnonymousCode())
                .creditPoints(ngo.getCreditPoints())
                .build());
    }

    /**
     * Dedicated Municipal Login Portal (/login/municipal)
     */
    @PostMapping("/login/municipal")
    public ResponseEntity<AuthDTOs.AuthResponse> loginMunicipal(@Valid @RequestBody AuthDTOs.LoginRequest request) {
        MunicipalAuthority municipal = municipalRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials or unauthorized Municipal portal access."));

        if (!passwordEncoder.matches(request.getPassword(), municipal.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials.");
        }

        String token = tokenProvider.generateToken(municipal.getId(), municipal.getEmail(), UserRole.MUNICIPAL);
        return ResponseEntity.ok(AuthDTOs.AuthResponse.builder()
                .token(token)
                .role("MUNICIPAL")
                .email(municipal.getEmail())
                .displayName("Ward " + municipal.getWardNumber() + " - " + municipal.getDepartmentName())
                .trustScore(municipal.getTrustScore().doubleValue())
                .build());
    }

    @PostMapping("/register/user")
    public ResponseEntity<AuthDTOs.AuthResponse> registerUser(@Valid @RequestBody AuthDTOs.UserRegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered.");
        }

        UserAccount user = UserAccount.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phoneNumber(request.getPhoneNumber())
                .build();
        user = userRepository.save(user);

        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), UserRole.USER);
        return ResponseEntity.ok(AuthDTOs.AuthResponse.builder()
                .token(token)
                .role("USER")
                .email(user.getEmail())
                .displayName(user.getFullName())
                .build());
    }

    @PostMapping("/register/ngo")
    public ResponseEntity<AuthDTOs.AuthResponse> registerNgo(@Valid @RequestBody AuthDTOs.NgoRegisterRequest request) {
        Point basePoint = geometryFactory.createPoint(new Coordinate(request.getBaseLongitude(), request.getBaseLatitude()));
        String anonCode = "NGO-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        NgoOrganization ngo = NgoOrganization.builder()
                .anonymousCode(anonCode)
                .orgName(request.getOrgName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .serviceLocation(basePoint)
                .operationalRadiusMeters(request.getOperationalRadiusMeters() > 0 ? request.getOperationalRadiusMeters() : 5000.0)
                .build();
        ngo = ngoRepository.save(ngo);

        String token = tokenProvider.generateToken(ngo.getId(), ngo.getEmail(), UserRole.NGO);
        return ResponseEntity.ok(AuthDTOs.AuthResponse.builder()
                .token(token)
                .role("NGO")
                .email(ngo.getEmail())
                .displayName(ngo.getOrgName())
                .anonymousReference(anonCode)
                .creditPoints(0)
                .build());
    }
}
