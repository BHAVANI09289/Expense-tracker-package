package com.example.expensetracker.data

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class ExpenseDatabaseTest {
    private lateinit var database: ExpenseDatabase
    private lateinit var context: Context

    @Before
    fun createDatabase() {
        context = ApplicationProvider.getApplicationContext<Context>()
        context.deleteDatabase("expense-persistence-test.db")
        database = Room.inMemoryDatabaseBuilder(
            context,
            ExpenseDatabase::class.java
        ).allowMainThreadQueries().build()
    }

    @After
    fun closeDatabase() {
        database.close()
        context.deleteDatabase("expense-persistence-test.db")
    }

    @Test
    fun expenseCanBeInsertedUpdatedAndDeleted() = runBlocking {
        val dao = database.expenseDao()
        val expense = Expense(
            title = "Lunch",
            amountPaise = 12500,
            category = "Food",
            dateEpochDay = 20_000
        )
        val id = dao.insert(expense)
        assertEquals(1, dao.observeAll().first().size)

        val inserted = dao.observeAll().first().single()
        dao.update(inserted.copy(amountPaise = 15000))
        assertEquals(15000L, dao.observeAll().first().single().amountPaise)

        dao.delete(inserted.copy(amountPaise = 15000))
        assertTrue(dao.observeAll().first().isEmpty())
        assertTrue(id > 0)
    }

    @Test
    fun expenseIsRestoredAfterDatabaseIsReopened() = runBlocking {
        val diskDatabase = Room.databaseBuilder(
            context,
            ExpenseDatabase::class.java,
            "expense-persistence-test.db"
        ).build()
        diskDatabase.expenseDao().insert(
            Expense(
                title = "Bus fare",
                amountPaise = 2500,
                category = "Transport",
                dateEpochDay = 20_001
            )
        )
        diskDatabase.close()

        val reopenedDatabase = Room.databaseBuilder(
            context,
            ExpenseDatabase::class.java,
            "expense-persistence-test.db"
        ).build()
        try {
            val restored = reopenedDatabase.expenseDao().observeAll().first().single()
            assertEquals("Bus fare", restored.title)
            assertEquals(2500L, restored.amountPaise)
        } finally {
            reopenedDatabase.close()
        }
    }
}
