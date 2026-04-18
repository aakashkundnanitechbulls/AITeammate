package com.expensetracker.dto;

import com.expensetracker.enums.ExpenseCategory;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategorySummaryDto {

  private ExpenseCategory category;
  private BigDecimal totalAmount;
  private Long count;
}