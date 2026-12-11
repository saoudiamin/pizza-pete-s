package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.JackpotSettingsRepository;
import com.pizzapetes.backend.Repo.JackpotSpinRepository;
import com.pizzapetes.backend.Repo.JackpotTokenLogRepository;
import com.pizzapetes.backend.Repo.PizzaRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.dto.JackpotSpinResponse;
import com.pizzapetes.backend.entities.JackpotSettings;
import com.pizzapetes.backend.entities.Pizza;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.TokenReason;
import com.pizzapetes.backend.entities.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class JackpotServiceTest {

    @Mock UserRepository userRepo;
    @Mock JackpotSpinRepository spinRepo;
    @Mock JackpotSettingsRepository settingsRepo;
    @Mock PizzaRepository pizzaRepo;
    @Mock CartService cartService;
    @Mock TokenLedgerService ledger;
    @Mock JackpotTokenLogRepository logRepo;

    @InjectMocks JackpotService jackpot;

    private User player;

    @BeforeEach
    void setUp() {
        player = TestData.user(1L, Role.CLIENT, 3);
        when(userRepo.findByIdForUpdate(1L)).thenReturn(Optional.of(player));
        when(pizzaRepo.findByAvailableTrue()).thenReturn(List.of(TestData.pizza(1L, "Margherita"), TestData.pizza(2L, "Reine")));
    }

    private void winProbability(double percent) {
        JackpotSettings s = new JackpotSettings();
        s.setWinProbability(percent);
        when(settingsRepo.findById(JackpotSettings.SINGLE_ID)).thenReturn(Optional.of(s));
    }

    // ----- Tokens gagnés à l'achat -----

    @ParameterizedTest
    @CsvSource({"0.0,0", "5.0,1", "19.99,1", "20.0,1", "39.0,1", "40.0,2", "45.0,2", "100.0,5"})
    void tokensForOrder_suitLaRegleDesTranchesDe20Dt(double total, int expected) {
        assertEquals(expected, JackpotService.tokensForOrder(total));
    }

    @Test
    void tokensForOrder_totalNulOuNegatifDonneZero() {
        assertEquals(0, JackpotService.tokensForOrder(null));
        assertEquals(0, JackpotService.tokensForOrder(-5.0));
    }

    // ----- Jouer -----

    @Test
    void spin_sansTokenEstRefuse() {
        player.setJackpotTokens(0);
        winProbability(100);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> jackpot.spin(1L));

        assertEquals(HttpStatus.BAD_REQUEST.value(), ex.getStatusCode().value());
        verify(ledger, never()).apply(any(), eq(-1), any(), any(), any());
        verify(cartService, never()).addFreePizza(any(), any());
    }

    @Test
    void spin_gagne_troisPizzasEtPizzaOfferteAuPanier() {
        winProbability(100);

        JackpotSpinResponse r = jackpot.spin(1L);

        assertTrue(r.won());
        assertEquals(List.of("PIZZA", "PIZZA", "PIZZA"), r.symbols());
        assertNotNull(r.prizePizzaName());
        verify(ledger).apply(player, -1, TokenReason.SPIN, null, null);
        verify(cartService).addFreePizza(eq(1L), any(Pizza.class));
    }

    @Test
    void spin_perdu_jamaisTroisPizzas() {
        winProbability(0);

        for (int i = 0; i < 300; i++) {
            JackpotSpinResponse r = jackpot.spin(1L);
            assertFalse(r.won());
            assertEquals(3, r.symbols().size());
            assertFalse(r.symbols().stream().allMatch("PIZZA"::equals), "trois pizzas sur une partie perdue");
            assertNull(r.prizePizzaName());
        }
        verify(cartService, never()).addFreePizza(any(), any());
    }

    @Test
    void spin_sansPizzaDisponible_neGagneJamais() {
        winProbability(100);
        when(pizzaRepo.findByAvailableTrue()).thenReturn(List.of());

        JackpotSpinResponse r = jackpot.spin(1L);

        assertFalse(r.won());
        verify(cartService, never()).addFreePizza(any(), any());
    }

    @Test
    void addTokens_passeParLeJournalAvecLAdmin() {
        User admin = TestData.user(9L, Role.ADMIN, 0);
        com.pizzapetes.backend.dto.AddTokensRequest req = new com.pizzapetes.backend.dto.AddTokensRequest(1L, 5);

        jackpot.addTokens(req, admin);

        verify(ledger).apply(player, 5, TokenReason.ADMIN_ADD, null, admin);
    }

    @Test
    void searchUsers_requeteTropCourteNeRenvoieRien() {
        assertTrue(jackpot.searchUsers("a").isEmpty());
        assertTrue(jackpot.searchUsers(null).isEmpty());
        verify(userRepo, never()).findTop10ByEmailContainingIgnoreCaseOrPhoneContaining(any(), any());
    }
}
