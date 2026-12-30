package com.example.expensetracker.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "expenses")
data class Expense(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val title: String,
    val amountPaise: Long,
    val category: String,
    val dateEpochDay: Long,
    val description: String = ""
)

object ExpenseCategories {
    val all = listOf("Food", "Transport", "Shopping", "Bills", "Health", "Other")
}
