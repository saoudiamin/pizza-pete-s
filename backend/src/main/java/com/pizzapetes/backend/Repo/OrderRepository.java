package com.pizzapetes.backend.Repo;

import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderCode(String orderCode);
    List<Order> findByStatus(OrderStatus status);
    Optional<Order> findByOrderCodeIgnoreCase(String orderCode);
    Optional<Order> findByUserIdAndStatus(Long userId, OrderStatus status);
    List<Order> findByStatusNotOrderByUpdatedAtDesc(OrderStatus status);
    List<Order> findByUserIdAndStatusNotOrderByUpdatedAtDesc(Long userId, OrderStatus status);
    List<Order> findByUserIdAndStatusOrderByUpdatedAtDesc(Long userId, OrderStatus status);
}