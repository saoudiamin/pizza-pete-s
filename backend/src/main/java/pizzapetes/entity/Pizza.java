package pizzapetes.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;


@Entity
@Table(name = "pizza")
@Getter @Setter @NoArgsConstructor
public class Pizza {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pizza")
    private Long idPizza;

    @Column(nullable = false)
    private String nom;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "prix_base", nullable = false, precision = 8, scale = 2)
    private BigDecimal prixBase;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(nullable = false)
    private boolean disponible = true;

    @ManyToMany
    @JoinTable(
            name = "pizza_garniture",
            joinColumns = @JoinColumn(name = "id_pizza"),
            inverseJoinColumns = @JoinColumn(name = "id_garniture"))
    private Set<Garniture> garnitures = new HashSet<>();
}