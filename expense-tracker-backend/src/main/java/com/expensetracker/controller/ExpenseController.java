package com.expensetracker.controller;

import com.expensetracker.dto.ExpenseRequestDto;
import com.expensetracker.dto.ExpenseResponseDto;
import com.expensetracker.dto.SummaryResponseDto;
import com.expensetracker.enums.ExpenseCategory;
import com.expensetracker.service.ExpenseService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

  private final ExpenseService expenseService;

  @GetMapping
  public ResponseEntity<Page<ExpenseResponseDto>> getAllExpenses(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "date") String sortBy,
      @RequestParam(defaultValue = "desc") String sortDir) {
    if (size > 100) {
      size = 100;
    }
    Sort sort =
        sortDir.equalsIgnoreCase("asc")
            ? Sort.by(sortBy).ascending()
            : Sort.by(sortBy).descending();
    Pageable pageable = PageRequest.of(page, size, sort);
    Page<ExpenseResponseDto> expenses = expenseService.findAll(pageable);
    return ResponseEntity.ok(expenses);
  }

  @PostMapping
  public ResponseEntity<ExpenseResponseDto> createExpense(
      @Valid @RequestBody ExpenseRequestDto request) {
    ExpenseResponseDto created = expenseService.create(request);
    return ResponseEntity.status(HttpStatus.CREATED)
        .header("Location", "/api/expenses/" + created.getId())
        .body(created);
  }

  @PutMapping("/{id}")
  public ResponseEntity<ExpenseResponseDto> updateExpense(
      @PathVariable Long id, @Valid @RequestBody ExpenseRequestDto request) {
    ExpenseResponseDto updated = expenseService.update(id, request);
    return ResponseEntity.ok(updated);
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> deleteExpense(@PathVariable Long id) {
    expenseService.delete(id);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/summary")
  public ResponseEntity<SummaryResponseDto> getSummary() {
    SummaryResponseDto summary = expenseService.calculateSummary();
    return ResponseEntity.ok(summary);
  }

  @GetMapping("/filter")
  public ResponseEntity<List<ExpenseResponseDto>> filterExpenses(
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate startDate,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate endDate,
      @RequestParam(required = false) List<ExpenseCategory> categories) {
    List<ExpenseResponseDto> filtered = expenseService.filter(startDate, endDate, categories);
    return ResponseEntity.ok(filtered);
  }
}