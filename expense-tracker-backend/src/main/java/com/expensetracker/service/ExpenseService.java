package com.expensetracker.service;

import com.expensetracker.dto.ExpenseRequestDto;
import com.expensetracker.dto.ExpenseResponseDto;
import com.expensetracker.dto.SummaryResponseDto;
import com.expensetracker.enums.ExpenseCategory;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ExpenseService {

  Page<ExpenseResponseDto> findAll(Pageable pageable);

  ExpenseResponseDto create(ExpenseRequestDto request);

  ExpenseResponseDto update(Long id, ExpenseRequestDto request);

  void delete(Long id);

  SummaryResponseDto calculateSummary();

  List<ExpenseResponseDto> filter(
      LocalDate startDate, LocalDate endDate, List<ExpenseCategory> categories);
}