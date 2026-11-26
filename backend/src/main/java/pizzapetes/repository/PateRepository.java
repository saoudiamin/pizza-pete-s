package pizzapetes.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import pizzapetes.entity.Pate;

public interface PateRepository extends JpaRepository<Pate, Long> {}
