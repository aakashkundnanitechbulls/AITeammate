package com.expensetracker.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.expensetracker.entity.Expense;
import com.expensetracker.enums.ExpenseCategory;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("dev")
class ExpenseRepositoryTest {

  @Autowired private ExpenseRepository expenseRepository;

  @Autowired private TestEntityManager entityManager;

  private Expense sampleExpense;

  @BeforeEach
  void setUp() {
    sampleExpense = new Expense();
    sampleExpense.setTitle("Test Expense");
    sampleExpense.setAmount(new BigDecimal("50.00"));
    sampleExpense.setCategory(ExpenseCategory.FOOD);
    sampleExpense.setDate(LocalDate.of(2026, 4, 18));
    sampleExpense.setNote("Test note");
  }

  @Test
  void shouldSaveExpense() {
    Expense saved = expenseRepository.save(sampleExpense);

    assertThat(saved.getId()).isNotNull();
    assertThat(saved.getTitle()).isEqualTo("Test Expense");
    assertThat(saved.getAmount()).isEqualByComparingTo(new BigDecimal("50.00"));
    assertThat(saved.getCategory()).isEqualTo(ExpenseCategory.FOOD);
  }

  @Test
  void shouldCalculateTotalAmount() {
    entityManager.persist(sampleExpense);

    Expense expense2 = new Expense();
    expense2.setTitle("Expense 2");
    expense2.setAmount(new BigDecimal("30.00"));
    expense2.setCategory(ExpenseCategory.TRAVEL);
    expense2.setDate(LocalDate.of(2026, 4, 17));
    entityManager.persistAndFlush(expense2);

    BigDecimal total = expenseRepository.calculateTotalAmount();

    assertThat(total).isEqualByComparingTo(new BigDecimal("80.00"));
  }

  @Test
  void shouldFilterByDateRange() {
    entityManager.persist(sampleExpense);

    Expense expense2 = new Expense();
    expense2.setTitle("Expense 2");
    expense2.setAmount(new BigDecimal("30.00"));
    expense2.setCategory(ExpenseCategory.TRAVEL);
    expense2.setDate(LocalDate.of(2026, 4, 10));
    entityManager.persistAndFlush(expense2);

    List<Expense> filtered =
        expenseRepository.findByDateBetween(LocalDate.of(2026, 4, 15), LocalDate.of(2026, 4, 20));

    assertThat(filtered).hasSize(1);
    assertThat(filtered.get(0).getTitle()).isEqualTo("Test Expense");
  }

  @Test
  void shouldFilterByCategory() {
    entityManager.persist(sampleExpense);

    Expense expense2 = new Expense();
    expense2.setTitle("Expense 2");
    expense2.setAmount(new BigDecimal("30.00"));
    expense2.setCategory(ExpenseCategory.TRAVEL);
    expense2.setDate(LocalDate.of(2026, 4, 17));
    entityManager.persistAndFlush(expense2);

    List<Expense> filtered = expenseRepository.findByCategoryIn(List.of(ExpenseCategory.FOOD));

    assertThat(filtered).hasSize(1);
    assertThat(filtered.get(0).getCategory()).isEqualTo(ExpenseCategory.FOOD);
  }
}