package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.JackpotTokenLogRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.entities.JackpotTokenLog;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.TokenReason;
import com.pizzapetes.backend.entities.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class TokenLedgerServiceTest {

    @Mock UserRepository userRepo;
    @Mock JackpotTokenLogRepository logRepo;

    @InjectMocks TokenLedgerService ledger;

    @Test
    void apply_ajouteEtEnregistreLeMouvement() {
        User client = TestData.user(1L, Role.CLIENT, 2);
        User admin = TestData.user(9L, Role.ADMIN, 0);

        int applied = ledger.apply(client, 3, TokenReason.ADMIN_ADD, null, admin);

        assertEquals(3, applied);
        assertEquals(5, client.getJackpotTokens());
        ArgumentCaptor<JackpotTokenLog> captor = ArgumentCaptor.forClass(JackpotTokenLog.class);
        verify(logRepo).save(captor.capture());
        JackpotTokenLog log = captor.getValue();
        assertEquals(3, log.getDelta());
        assertEquals(5, log.getBalanceAfter());
        assertEquals(TokenReason.ADMIN_ADD, log.getReason());
        assertSame(admin, log.getAdmin());
        assertSame(client, log.getUser());
    }

    @Test
    void apply_leSoldeNeDescendJamaisSousZero() {
        User client = TestData.user(1L, Role.CLIENT, 2);

        int applied = ledger.apply(client, -5, TokenReason.ORDER_CANCELLED, "PP-1", null);

        assertEquals(-2, applied);
        assertEquals(0, client.getJackpotTokens());
    }

    @Test
    void apply_sansEffetNEnregistreRien() {
        User client = TestData.user(1L, Role.CLIENT, 0);

        int applied = ledger.apply(client, -1, TokenReason.SPIN, null, null);

        assertEquals(0, applied);
        verify(logRepo, never()).save(any());
        verify(userRepo, never()).save(any());
    }

    @Test
    void revokeOrderTokens_retireUneSeuleFois() {
        User client = TestData.user(1L, Role.CLIENT, 5);
        Order order = TestData.order("PP-1", OrderStatus.CANCELLED, client);
        order.setJackpotTokensEarned(2);

        assertEquals(-2, ledger.revokeOrderTokens(order, client));
        assertEquals(3, client.getJackpotTokens());
        assertEquals(0, order.getJackpotTokensEarned());

        // Deuxième appel : rien de plus n'est retiré
        assertEquals(0, ledger.revokeOrderTokens(order, client));
        assertEquals(3, client.getJackpotTokens());
    }
}
