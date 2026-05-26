package com.mockmate.repository;

import com.mockmate.entity.Interview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {
    Page<Interview> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    List<Interview> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    @Query("SELECT COUNT(i) FROM Interview i WHERE i.user.id = :userId AND DATE(i.createdAt) = CURRENT_DATE")
    long countInterviewsCreatedTodayByUserId(Long userId);

    @Query("SELECT i.category, COUNT(i) FROM Interview i GROUP BY i.category")
    List<Object[]> countInterviewsByCategory();
    
    @Query("SELECT DATE(i.createdAt), COUNT(i) FROM Interview i GROUP BY DATE(i.createdAt) ORDER BY DATE(i.createdAt) ASC")
    List<Object[]> countInterviewsByDate();
}
