package com.expensetracker.dto;

import com.expensetracker.enums.ExpenseCategory;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseRequestDto {

  @NotBlank(message = "Title is required")
  @Size(min = 1, max = 100, message = "Title must be between 1 and 100 characters")
  private String title;

  @NotNull(message = "Amount is required")
  @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
  @Digits(integer = 8, fraction = 2, message = "Amount must have at most 2 decimal places")
  private BigDecimal amount;

  @NotNull(message = "Category is required")
  private ExpenseCategory category;

  @NotNull(message = "Date is required")
  @PastOrPresent(message = "Date cannot be in the future")
  private LocalDate date;

  @Size(max = 500, message = "Note must not exceed 500 characters")
  private String note;
}