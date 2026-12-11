package com.pizzapetes.backend.entities;

/** Origine d'un mouvement de tokens Jackpot. */
public enum TokenReason {
    ADMIN_ADD,        // ajout à la caisse par un administrateur (+)
    ORDER_EARNED,     // gagné grâce à une commande (+)
    ORDER_CANCELLED,  // retiré car la commande a été annulée (-)
    SPIN              // dépensé pour un tour de machine à sous (-)
}
