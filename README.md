# Expense Tracker

A local-first expense tracker with a native Android app (Kotlin, Jetpack Compose, Room, MVVM, and Flow) and a separate responsive HTML/CSS/JavaScript companion.

## Project layout

```text
.
├── app/
│   └── src/
│       ├── main/
│       │   ├── java/com/example/expensetracker/
│       │   │   ├── MainActivity.kt
│       │   │   ├── data/
│       │   │   │   ├── Expense.kt
│       │   │   │   ├── ExpenseDao.kt
│       │   │   │   ├── ExpenseDatabase.kt
│       │   │   │   └── ExpenseRepository.kt
│       │   │   └── ui/
│       │   │       ├── ExpenseScreen.kt
│       │   │       └── ExpenseViewModel.kt
│       │   └── AndroidManifest.xml
│       └── androidTest/java/com/example/expensetracker/data/ExpenseDatabaseTest.kt
├── web/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── app/build.gradle.kts
├── build.gradle.kts
└── settings.gradle.kts
```

## Android app

### Requirements

- Android Studio with JDK 17
- Android SDK 35
- Gradle 8.9 or newer (the Android Gradle Plugin is 8.7.3)

Open the project root in Android Studio, let Gradle sync, then run the `app` configuration on an API 26+ emulator or device. Dependencies and versions are declared in `app/build.gradle.kts`. No sample expenses are inserted: a clean install intentionally starts empty.

Expenses are stored in the app-private `expense-tracker.db` Room database. `ExpenseDao` exposes a `Flow` for the expense list and suspend write operations; Room executes its database work off the UI thread. The ViewModel validates input, coordinates writes, and presents persistence errors to the UI. Amounts are stored as integer paise to avoid floating-point rounding in totals.

### Features

- Create, edit, and delete expenses
- Required title, positive amount (maximum two decimal places), category, and date; optional description
- Rupee-formatted grand total and totals by category
- Empty-state messaging and restoration from Room after app restart
- Categories: Food, Transport, Shopping, Bills, Health, and Other

## HTML/CSS companion

Open `web/index.html` in a modern browser. It supports add/edit/delete, validation, category totals, and an empty state. The companion saves to the browser's `localStorage`; its records are separate from the Android Room database and are not synced between devices or app versions. It uses no external images or assets.

## Validation and tests

An Android instrumentation test is included at `app/src/androidTest/java/com/example/expensetracker/data/ExpenseDatabaseTest.kt`. It exercises Room insert, update, and delete behavior. Run it from Android Studio or with `./gradlew connectedDebugAndroidTest` after a Gradle wrapper has been generated and an emulator/device is available.

Manual checks:

1. Add an expense with a title, amount, category, date, and optional description; verify it appears and the total changes.
2. Restart the Android app and confirm the record remains.
3. Edit the amount and verify the row and total update.
4. Delete the record and verify it disappears; confirm the empty state when the last record is removed.
5. Try a blank title, zero/negative amount, or more than two decimal places; saving should be rejected.
6. In the web companion, repeat the add/edit/delete/validation checks, then reload the page to verify browser-local persistence.

Build/test execution evidence should be recorded after running the checks in an environment with the Android toolchain. This workspace did not include Java, Gradle, or an Android SDK at implementation time, so Android build and instrumentation-test results have not been claimed.

## Design decisions

- Android remains the primary application and uses Compose; HTML/CSS are delivered as an independent web companion because they do not style native Compose views.
- Both apps store data locally only: Room on Android and browser localStorage on the web.
- Room schema starts at version 1; no destructive migration fallback is configured.
- The default and only currency is Indian Rupees (₹).
