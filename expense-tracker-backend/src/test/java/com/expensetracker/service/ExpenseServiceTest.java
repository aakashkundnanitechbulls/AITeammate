package com.expensetracker.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.expensetracker.dto.ExpenseRequestDto;
import com.expensetracker.dto.ExpenseResponseDto;
import com.expensetracker.dto.SummaryResponseDto;
import com.expensetracker.entity.Expense;
import com.expensetracker.enums.ExpenseCategory;
import com.expensetracker.exception.ResourceNotFoundException;
import com.expensetracker.repository.ExpenseRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@ExtendWith(MockitoExtension.class)
class ExpenseServiceTest {

  @Mock private ExpenseRepository expenseRepository;

  @InjectMocks private ExpenseServiceImpl expenseService;

  private ExpenseRequestDto requestDto;
  private Expense expense;

  @BeforeEach
  void setUp() {
    requestDto =
        new ExpenseRequestDto(
            "Test Expense",
            new BigDecimal("50.00"),
            ExpenseCategory.FOOD,
            LocalDate.of(2026, 4, 18),
            "Test note");

    expense = new Expense();
    expense.setId(1L);
    expense.setTitle("Test Expense");
    expense.setAmount(new BigDecimal("50.00"));
    expense.setCategory(ExpenseCategory.FOOD);
    expense.setDate(LocalDate.of(2026, 4, 18));
    expense.setNote("Test note");
  }

  @Test
  void shouldCreateExpense() {
    when(expenseRepository.save(any(Expense.class))).thenReturn(expense);

    ExpenseResponseDto result = expenseService.create(requestDto);

    assertThat(result).isNotNull();
    assertThat(result.getId()).isEqualTo(1L);
    assertThat(result.getTitle()).isEqualTo("Test Expense");
    assertThat(result.getAmount()).isEqualByComparingTo(new BigDecimal("50.00"));
    verify(expenseRepository, times(1)).save(any(Expense.class));
  }

  @Test
  void shouldFindAllExpenses() {
    Pageable pageable = PageRequest.of(0, 20);
    Page<Expense> page = new PageImpl<>(List.of(expense));
    when(expenseRepository.findAll(pageable)).thenReturn(page);

    Page<ExpenseResponseDto> result = expenseService.findAll(pageable);

    assertThat(result).isNotNull();
    assertThat(result.getContent()).hasSize(1);
    assertThat(result.getContent().get(0).getTitle()).isEqualTo("Test Expense");
    verify(expenseRepository, times(1)).findAll(pageable);
  }

  @Test
  void shouldUpdateExpense() {
    when(expenseRepository.findById(1L)).thenReturn(Optional.of(expense));
    when(expenseRepository.save(any(Expense.class))).thenReturn(expense);

    ExpenseResponseDto result = expenseService.update(1L, requestDto);

    assertThat(result).isNotNull();
    verify(expenseRepository, times(1)).findById(1L);
    verify(expenseRepository, times(1)).save(any(Expense.class));
  }

  @Test
  void shouldThrowExceptionWhenUpdatingNonExistentExpense() {
    when(expenseRepository.findById(999L)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> expenseService.update(999L, requestDto))
        .isInstanceOf(ResourceNotFoundException.class)
        .hasMessageContaining("Expense not found with ID: 999");
  }

  @Test
  void shouldDeleteExpense() {
    when(expenseRepository.existsById(1L)).thenReturn(true);
    doNothing().when(expenseRepository).deleteById(1L);

    expenseService.delete(1L);

    verify(expenseRepository, times(1)).existsById(1L);
    verify(expenseRepository, times(1)).deleteById(1L);
  }

  @Test
  void shouldThrowExceptionWhenDeletingNonExistentExpense() {
    when(expenseRepository.existsById(999L)).thenReturn(false);

    assertThatThrownBy(() -> expenseService.delete(999L))
        .isInstanceOf(ResourceNotFoundException.class)
        .hasMessageContaining("Expense not found with ID: 999");
  }

  @Test
  void shouldCalculateSummary() {
    when(expenseRepository.calculateTotalAmount()).thenReturn(new BigDecimal("100.00"));
    Object[] categoryRow = {ExpenseCategory.FOOD, new BigDecimal("50.00"), 2L};
    when(expenseRepository.findCategorySummary()).thenReturn(List.of(categoryRow));

    SummaryResponseDto result = expenseService.calculateSummary();

    assertThat(result).isNotNull();
    assertThat(result.getTotalAmount()).isEqualByComparingTo(new BigDecimal("100.00"));
    assertThat(result.getCategorySummaries()).hasSize(5);
    verify(expenseRepository, times(1)).calculateTotalAmount();
    verify(expenseRepository, times(1)).findCategorySummary();
  }
}