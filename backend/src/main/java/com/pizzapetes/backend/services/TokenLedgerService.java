package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.JackpotTokenLogRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.entities.JackpotTokenLog;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.TokenReason;
import com.pizzapetes.backend.entities.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seul point de passage pour modifier le solde de tokens d'un client :
 * chaque mouvement est enregistré dans le journal (qui, combien, pourquoi, solde obtenu).
 * L'appelant doit avoir verrouillé l'utilisateur (UserRepository.findByIdForUpdate).
 */
@Service
@RequiredArgsConstructor
public class TokenLedgerService {

    private final UserRepository userRepo;
    private final JackpotTokenLogRepository logRepo;

    /**
     * Applique une variation (positive ou négative). Le solde ne descend jamais sous 0.
     * Retourne la variation réellement appliquée.
     */
    @Transactional
    public int apply(User user, int delta, TokenReason reason, String orderCode, User admin) {
        int before = user.getJackpotTokens();
        int after = Math.max(0, before + delta);
        int applied = after - before;
        if (applied == 0) {
            return 0;
        }

        user.setJackpotTokens(after);
        userRepo.save(user);

        JackpotTokenLog log = new JackpotTokenLog();
        log.setUser(user);
        log.setAdmin(admin);
        log.setDelta(applied);
        log.setReason(reason);
        log.setOrderCode(orderCode);
        log.setBalanceAfter(after);
        logRepo.save(log);
        return applied;
    }

    /**
     * Retire les tokens gagnés grâce à une commande annulée.
     * Ne fait rien si déjà retirés (le compteur de la commande passe à 0).
     */
    @Transactional
    public int revokeOrderTokens(Order order, User owner) {
        int earned = order.getJackpotTokensEarned();
        if (earned <= 0) {
            return 0;
        }
        order.setJackpotTokensEarned(0);
        return apply(owner, -earned, TokenReason.ORDER_CANCELLED, order.getOrderCode(), null);
    }
}
