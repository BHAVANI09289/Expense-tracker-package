package com.example.expensetracker.data

import kotlinx.coroutines.flow.Flow

class ExpenseRepository(private val expenseDao: ExpenseDao) {
    val expenses: Flow<List<Expense>> = expenseDao.observeAll()

    suspend fun save(expense: Expense) {
        if (expense.id == 0L) {
            expenseDao.insert(expense)
        } else {
            expenseDao.update(expense)
        }
    }

    suspend fun delete(expense: Expense) {
        expenseDao.delete(expense)
    }
}
