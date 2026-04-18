package com.expensetracker.service;

import com.expensetracker.dto.CategorySummaryDto;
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
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExpenseServiceImpl implements ExpenseService {

  private final ExpenseRepository expenseRepository;

  @Override
  @Transactional(readOnly = true)
  public Page<ExpenseResponseDto> findAll(Pageable pageable) {
    log.info(
        "Fetching expenses - page: {}, size: {}",
        pageable.getPageNumber(),
        pageable.getPageSize());
    Page<Expense> expenses = expenseRepository.findAll(pageable);
    log.info(
        "Found {} expenses out of {} total",
        expenses.getNumberOfElements(),
        expenses.getTotalElements());
    return expenses.map(this::toResponseDto);
  }

  @Override
  @Transactional
  public ExpenseResponseDto create(ExpenseRequestDto request) {
    log.info("Creating new expense: {}", request.getTitle());
    Expense expense = new Expense();
    expense.setTitle(request.getTitle());
    expense.setAmount(request.getAmount());
    expense.setCategory(request.getCategory());
    expense.setDate(request.getDate());
    expense.setNote(request.getNote());
    Expense saved = expenseRepository.save(expense);
    log.info("Created expense with ID: {}", saved.getId());
    return toResponseDto(saved);
  }

  @Override
  @Transactional
  public ExpenseResponseDto update(Long id, ExpenseRequestDto request) {
    log.info("Updating expense ID: {}", id);
    Expense existing =
        expenseRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));
    existing.setTitle(request.getTitle());
    existing.setAmount(request.getAmount());
    existing.setCategory(request.getCategory());
    existing.setDate(request.getDate());
    existing.setNote(request.getNote());
    Expense updated = expenseRepository.save(existing);
    log.info("Updated expense ID: {}", id);
    return toResponseDto(updated);
  }

  @Override
  @Transactional
  public void delete(Long id) {
    log.info("Deleting expense ID: {}", id);
    if (!expenseRepository.existsById(id)) {
      throw new ResourceNotFoundException("Expense not found with ID: " + id);
    }
    expenseRepository.deleteById(id);
    log.info("Deleted expense ID: {}", id);
  }

  @Override
  @Transactional(readOnly = true)
  public SummaryResponseDto calculateSummary() {
    log.info("Calculating expense summary");
    BigDecimal totalAmount = expenseRepository.calculateTotalAmount();
    List<Object[]> results = expenseRepository.findCategorySummary();
    List<CategorySummaryDto> categorySummaries =
        results.stream()
            .map(
                row ->
                    new CategorySummaryDto(
                        (ExpenseCategory) row[0], (BigDecimal) row[1], (Long) row[2]))
            .collect(Collectors.toList());

    for (ExpenseCategory category : ExpenseCategory.values()) {
      boolean exists = categorySummaries.stream().anyMatch(cs -> cs.getCategory() == category);
      if (!exists) {
        categorySummaries.add(new CategorySummaryDto(category, BigDecimal.ZERO, 0L));
      }
    }

    log.info(
        "Summary calculated - Total: {}, Categories: {}",
        totalAmount,
        categorySummaries.size());
    return new SummaryResponseDto(totalAmount, categorySummaries);
  }

  @Override
  @Transactional(readOnly = true)
  public List<ExpenseResponseDto> filter(
      LocalDate startDate, LocalDate endDate, List<ExpenseCategory> categories) {
    log.info(
        "Filtering expenses - startDate: {}, endDate: {}, categories: {}",
        startDate,
        endDate,
        categories);

    List<Expense> filtered;

    if (startDate != null && endDate != null && categories != null && !categories.isEmpty()) {
      filtered =
          expenseRepository.findByDateBetweenAndCategoryIn(startDate, endDate, categories);
    } else if (startDate != null && endDate != null) {
      filtered = expenseRepository.findByDateBetween(startDate, endDate);
    } else if (categories != null && !categories.isEmpty()) {
      filtered = expenseRepository.findByCategoryIn(categories);
    } else {
      filtered = expenseRepository.findAll(Sort.by(Sort.Direction.DESC, "date"));
    }

    log.info("Found {} filtered expenses", filtered.size());
    return filtered.stream().map(this::toResponseDto).collect(Collectors.toList());
  }

  private ExpenseResponseDto toResponseDto(Expense expense) {
    return new ExpenseResponseDto(
        expense.getId(),
        expense.getTitle(),
        expense.getAmount(),
        expense.getCategory(),
        expense.getDate(),
        expense.getNote(),
        expense.getCreatedAt());
  }
}