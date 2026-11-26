package pizzapetes.entity;


import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "taille")
@Getter @Setter @NoArgsConstructor
public class Taille {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_taille")
    private Long idTaille;

    @Column(nullable = false, unique = true)
    private String nom;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal coefficient;

    @Column(name = "diametre_cm")
    private Integer diametreCm;
}