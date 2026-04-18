package com.expensetracker.repository;

import com.expensetracker.entity.Expense;
import com.expensetracker.enums.ExpenseCategory;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

  @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e")
  BigDecimal calculateTotalAmount();

  @Query("SELECT e.category, SUM(e.amount), COUNT(e) FROM Expense e GROUP BY e.category")
  List<Object[]> findCategorySummary();

  @Query(
      "SELECT e FROM Expense e WHERE e.date BETWEEN :startDate AND :endDate "
          + "AND e.category IN :categories ORDER BY e.date DESC")
  List<Expense> findByDateBetweenAndCategoryIn(
      @Param("startDate") LocalDate startDate,
      @Param("endDate") LocalDate endDate,
      @Param("categories") List<ExpenseCategory> categories);

  @Query(
      "SELECT e FROM Expense e WHERE e.date BETWEEN :startDate AND :endDate ORDER BY e.date DESC")
  List<Expense> findByDateBetween(
      @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

  @Query("SELECT e FROM Expense e WHERE e.category IN :categories ORDER BY e.date DESC")
  List<Expense> findByCategoryIn(@Param("categories") List<ExpenseCategory> categories);

  @Query("SELECT e FROM Expense e ORDER BY e.date DESC")
  Page<Expense> findAllOrderByDateDesc(Pageable pageable);
}