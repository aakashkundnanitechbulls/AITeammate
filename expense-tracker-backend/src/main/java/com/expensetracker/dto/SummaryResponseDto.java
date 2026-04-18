package com.expensetracker.dto;

import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SummaryResponseDto {

  private BigDecimal totalAmount;
  private List<CategorySummaryDto> categorySummaries;
}