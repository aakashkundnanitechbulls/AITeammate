package com.expensetracker.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.expensetracker.dto.ExpenseRequestDto;
import com.expensetracker.dto.ExpenseResponseDto;
import com.expensetracker.enums.ExpenseCategory;
import com.expensetracker.service.ExpenseService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ExpenseController.class)
class ExpenseControllerTest {

  @Autowired private MockMvc mockMvc;

  @Autowired private ObjectMapper objectMapper;

  @MockBean private ExpenseService expenseService;

  private ExpenseRequestDto requestDto;
  private ExpenseResponseDto responseDto;

  @BeforeEach
  void setUp() {
    requestDto =
        new ExpenseRequestDto(
            "Test Expense",
            new BigDecimal("50.00"),
            ExpenseCategory.FOOD,
            LocalDate.of(2026, 4, 18),
            "Test note");

    responseDto =
        new ExpenseResponseDto(
            1L,
            "Test Expense",
            new BigDecimal("50.00"),
            ExpenseCategory.FOOD,
            LocalDate.of(2026, 4, 18),
            "Test note",
            Instant.now());
  }

  @Test
  void shouldGetAllExpenses() throws Exception {
    Page<ExpenseResponseDto> page = new PageImpl<>(List.of(responseDto));
    when(expenseService.findAll(any())).thenReturn(page);

    mockMvc
        .perform(get("/api/expenses").param("page", "0").param("size", "20"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.content").isArray())
        .andExpect(jsonPath("$.content[0].title").value("Test Expense"))
        .andExpect(jsonPath("$.totalElements").value(1));
  }

  @Test
  void shouldCreateExpense() throws Exception {
    when(expenseService.create(any(ExpenseRequestDto.class))).thenReturn(responseDto);

    mockMvc
        .perform(
            post("/api/expenses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestDto)))
        .andExpect(status().isCreated())
        .andExpect(header().exists("Location"))
        .andExpect(jsonPath("$.id").value(1))
        .andExpect(jsonPath("$.title").value("Test Expense"))
        .andExpect(jsonPath("$.amount").value(50.00));
  }

  @Test
  void shouldReturnBadRequestForInvalidExpense() throws Exception {
    ExpenseRequestDto invalidDto =
        new ExpenseRequestDto(
            "", new BigDecimal("-10.00"), ExpenseCategory.FOOD, LocalDate.of(2026, 4, 18), null);

    mockMvc
        .perform(
            post("/api/expenses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidDto)))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.message").value("Validation failed"))
        .andExpect(jsonPath("$.fieldErrors").exists());
  }

  @Test
  void shouldUpdateExpense() throws Exception {
    when(expenseService.update(eq(1L), any(ExpenseRequestDto.class))).thenReturn(responseDto);

    mockMvc
        .perform(
            put("/api/expenses/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestDto)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(1))
        .andExpect(jsonPath("$.title").value("Test Expense"));
  }

  @Test
  void shouldDeleteExpense() throws Exception {
    mockMvc.perform(delete("/api/expenses/1")).andExpect(status().isNoContent());
  }
}