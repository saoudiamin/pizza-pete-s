package pizzapetes.repository;

import pizzapetes.entity.Garniture;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GarnitureRepository extends JpaRepository<Garniture, Long> {}