package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.JackpotSettingsRepository;
import com.pizzapetes.backend.Repo.JackpotTokenLogRepository;
import com.pizzapetes.backend.Repo.JackpotSpinRepository;
import com.pizzapetes.backend.Repo.PizzaRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entities.JackpotSettings;
import com.pizzapetes.backend.entities.JackpotSpin;
import com.pizzapetes.backend.entities.JackpotTokenLog;
import com.pizzapetes.backend.entities.Pizza;
import com.pizzapetes.backend.entities.TokenReason;
import com.pizzapetes.backend.entities.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;

/**
 * Jackpot : machine à sous à 3 rouleaux. Un tour coûte 1 token.
 * Trois pizzas alignées = une pizza offerte (tirée au hasard), ajoutée au panier à 0 DT.
 * Le résultat est toujours décidé ici, côté serveur.
 */
@Service
@RequiredArgsConstructor
public class JackpotService {

    public static final String PIZZA = "PIZZA";
    private static final List<String> OTHER_SYMBOLS = List.of("TOMATO", "CHEESE", "MUSHROOM", "OLIVE", "PEPPER");
    private static final double TOKEN_STEP_DT = 20.0;

    private final SecureRandom random = new SecureRandom();

    private final UserRepository userRepo;
    private final JackpotSpinRepository spinRepo;
    private final JackpotSettingsRepository settingsRepo;
    private final PizzaRepository pizzaRepo;
    private final CartService cartService;
    private final TokenLedgerService ledger;
    private final JackpotTokenLogRepository logRepo;

    /**
     * Tokens gagnés pour une commande : 1 token par tranche de 20 DT,
     * au minimum 1 token pour toute commande payante, 0 si le total est nul.
     * Exemples : 0 DT = 0, 10 DT = 1, 20 DT = 1, 45 DT = 2.
     */
    public static int tokensForOrder(Double total) {
        if (total == null || total <= 0) return 0;
        return Math.max(1, (int) Math.floor(total / TOKEN_STEP_DT));
    }

    @Transactional
    public JackpotStateDto getState(Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        List<JackpotSpinDto> history = spinRepo.findTop10ByUserIdOrderByPlayedAtDesc(userId).stream()
                .map(this::toDto)
                .toList();
        return new JackpotStateDto(user.getJackpotTokens(), history);
    }

    @Transactional
    public JackpotSpinResponse spin(Long userId) {
        User user = userRepo.findByIdForUpdate(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        if (user.getJackpotTokens() < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Vous n'avez plus de token. Achetez-en à la caisse (2 DT) ou gagnez-en en commandant.");
        }
        ledger.apply(user, -1, TokenReason.SPIN, null, null);

        List<Pizza> pizzas = pizzaRepo.findByAvailableTrue();
        double probability = getSettings().getWinProbability();
        boolean won = !pizzas.isEmpty() && random.nextDouble() * 100.0 < probability;

        List<String> symbols;
        String prizeName = null;
        if (won) {
            Pizza prize = pizzas.get(random.nextInt(pizzas.size()));
            prizeName = prize.getName();
            symbols = List.of(PIZZA, PIZZA, PIZZA);
            cartService.addFreePizza(userId, prize);
        } else {
            symbols = losingSymbols();
        }

        JackpotSpin spin = new JackpotSpin();
        spin.setUser(user);
        spin.setSymbols(String.join(",", symbols));
        spin.setWon(won);
        spin.setPrizePizzaName(prizeName);
        spinRepo.save(spin);

        return new JackpotSpinResponse(symbols, won, prizeName, user.getJackpotTokens());
    }

    // ----- Administration (caisse) -----

    @Transactional
    public JackpotSettingsDto getSettingsDto() {
        return new JackpotSettingsDto(getSettings().getWinProbability());
    }

    @Transactional
    public JackpotSettingsDto updateSettings(JackpotSettingsDto dto) {
        JackpotSettings s = getSettings();
        s.setWinProbability(dto.winProbability());
        return new JackpotSettingsDto(settingsRepo.save(s).getWinProbability());
    }

    @Transactional
    public List<JackpotUserDto> searchUsers(String query) {
        String q = query == null ? "" : query.trim();
        if (q.length() < 2) return List.of();
        return userRepo.findTop10ByEmailContainingIgnoreCaseOrPhoneContaining(q, q).stream()
                .map(this::toUserDto)
                .toList();
    }

    @Transactional
    public JackpotUserDto addTokens(AddTokensRequest req, User admin) {
        User user = userRepo.findByIdForUpdate(req.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Client introuvable"));
        ledger.apply(user, req.amount(), TokenReason.ADMIN_ADD, null, admin);
        return toUserDto(user);
    }

    @Transactional(readOnly = true)
    public List<JackpotLogDto> getLog() {
        return logRepo.findTop50ByOrderByCreatedAtDesc().stream()
                .map(this::toLogDto)
                .toList();
    }

    // ----- Interne -----

    private JackpotSettings getSettings() {
        return settingsRepo.findById(JackpotSettings.SINGLE_ID)
                .orElseGet(() -> settingsRepo.save(new JackpotSettings()));
    }

    /** Trois symboles au hasard, mais jamais trois pizzas (ce serait un gain). */
    private List<String> losingSymbols() {
        List<String> all = new ArrayList<>(OTHER_SYMBOLS);
        all.add(PIZZA);
        while (true) {
            List<String> result = new ArrayList<>(3);
            for (int i = 0; i < 3; i++) {
                result.add(all.get(random.nextInt(all.size())));
            }
            boolean threePizzas = result.stream().allMatch(PIZZA::equals);
            if (!threePizzas) return result;
        }
    }

    private JackpotSpinDto toDto(JackpotSpin s) {
        return new JackpotSpinDto(List.of(s.getSymbols().split(",")), s.isWon(),
                s.getPrizePizzaName(), s.getPlayedAt());
    }

    private JackpotLogDto toLogDto(JackpotTokenLog l) {
        return new JackpotLogDto(l.getCreatedAt(), l.getUser().getEmail(), l.getDelta(),
                l.getReason().name(), l.getOrderCode(),
                l.getAdmin() != null ? l.getAdmin().getEmail() : null, l.getBalanceAfter());
    }

    private JackpotUserDto toUserDto(User u) {
        return new JackpotUserDto(u.getId(), u.getFirstName(), u.getLastName(),
                u.getEmail(), u.getPhone(), u.getJackpotTokens());
    }
}
