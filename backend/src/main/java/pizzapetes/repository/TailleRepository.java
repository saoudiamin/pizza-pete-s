package pizzapetes.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import pizzapetes.entity.Taille;

public interface TailleRepository extends JpaRepository<Taille, Long> {}
