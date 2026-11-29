package io.github.kacper47.dategame.game;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface GameRepository extends JpaRepository<Game, UUID> {

    /** Locks the row, so two answers sent at the same moment are handled one after another. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select g from Game g where g.id = :id")
    Optional<Game> findByIdForUpdate(UUID id);

    @Query("select g.id from Game g where g.user.id = :userId order by g.startedAt desc limit 1")
    Optional<UUID> findLatestGameId(Long userId);

    Page<Game> findByUserId(Long userId, Pageable pageable);
}
