package com.expensetracker.dto;

import com.expensetracker.enums.ExpenseCategory;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseResponseDto {

  private Long id;
  private String title;
  private BigDecimal amount;
  private ExpenseCategory category;
  private LocalDate date;
  private String note;
  private Instant createdAt;
}