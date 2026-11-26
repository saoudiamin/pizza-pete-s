package pizzapetes.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "pate")
@Getter @Setter @NoArgsConstructor
public class Pate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pate")
    private Long idPate;

    @Column(nullable = false, unique = true)
    private String nom;

    private String description;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal supplement;

    @Column(nullable = false)
    private boolean disponible = true;
}