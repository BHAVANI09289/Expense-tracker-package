package com.example.expensetracker.ui

import android.database.sqlite.SQLiteException
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.expensetracker.data.Expense
import com.example.expensetracker.data.ExpenseCategories
import com.example.expensetracker.data.ExpenseRepository
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.LocalDate
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class ExpenseViewModel(private val repository: ExpenseRepository) : ViewModel() {
    val expenses: StateFlow<List<Expense>> = repository.expenses.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = emptyList()
    )

    private val _errorMessage = MutableStateFlow<String?>(null)
    val errorMessage: StateFlow<String?> = _errorMessage

    fun clearError() {
        _errorMessage.value = null
    }

    fun saveExpense(
        id: Long,
        title: String,
        amount: String,
        category: String,
        date: LocalDate,
        description: String
    ): Boolean {
        val cleanTitle = title.trim()
        if (cleanTitle.isEmpty()) {
            _errorMessage.value = "Enter an expense title."
            return false
        }
        if (category !in ExpenseCategories.all) {
            _errorMessage.value = "Choose a valid category."
            return false
        }
        val amountPaise = parseAmountPaise(amount)
        if (amountPaise == null || amountPaise <= 0L) {
            _errorMessage.value = "Enter an amount greater than ₹0, with up to 2 decimal places."
            return false
        }

        val expense = Expense(
            id = id,
            title = cleanTitle,
            amountPaise = amountPaise,
            category = category,
            dateEpochDay = date.toEpochDay(),
            description = description.trim()
        )

        viewModelScope.launch {
            try {
                repository.save(expense)
                _errorMessage.value = null
            } catch (exception: SQLiteException) {
                _errorMessage.value = "Could not save this expense. Please try again."
            }
        }
        return true
    }

    fun deleteExpense(expense: Expense) {
        viewModelScope.launch {
            try {
                repository.delete(expense)
                _errorMessage.value = null
            } catch (exception: SQLiteException) {
                _errorMessage.value = "Could not delete this expense. Please try again."
            }
        }
    }

    private fun parseAmountPaise(value: String): Long? {
        val parsed = try {
            BigDecimal(value.trim()).setScale(2, RoundingMode.UNNECESSARY)
        } catch (exception: NumberFormatException) {
            return null
        } catch (exception: ArithmeticException) {
            return null
        }
        return try {
            parsed.movePointRight(2).longValueExact()
        } catch (exception: ArithmeticException) {
            null
        }
    }
}
