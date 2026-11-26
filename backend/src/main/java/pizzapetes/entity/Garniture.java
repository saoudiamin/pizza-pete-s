package pizzapetes.entity;


import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "garniture")
@Getter @Setter @NoArgsConstructor
public class Garniture {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_garniture")
    private Long idGarniture;

    @Column(nullable = false, unique = true)
    private String nom;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal prix;

    @Column(nullable = false)
    private boolean disponible;
}
