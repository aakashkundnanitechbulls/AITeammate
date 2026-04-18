package com.expensetracker.entity;

import com.expensetracker.enums.ExpenseCategory;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(
    name = "expenses",
    indexes = {
      @Index(name = "idx_expenses_date", columnList = "date DESC"),
      @Index(name = "idx_expenses_category", columnList = "category"),
      @Index(name = "idx_expenses_date_category", columnList = "date DESC, category")
    })
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Expense {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 100)
  @NotBlank(message = "Title is required")
  @Size(min = 1, max = 100, message = "Title must be between 1 and 100 characters")
  private String title;

  @Column(nullable = false, precision = 10, scale = 2)
  @NotNull(message = "Amount is required")
  @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
  @Digits(integer = 8, fraction = 2, message = "Amount must have at most 2 decimal places")
  private BigDecimal amount;

  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  @NotNull(message = "Category is required")
  private ExpenseCategory category;

  @Column(nullable = false)
  @NotNull(message = "Date is required")
  @PastOrPresent(message = "Date cannot be in the future")
  private LocalDate date;

  @Column(length = 500, columnDefinition = "TEXT")
  @Size(max = 500, message = "Note must not exceed 500 characters")
  private String note;

  @Column(nullable = false, updatable = false)
  @CreationTimestamp
  private Instant createdAt;
}