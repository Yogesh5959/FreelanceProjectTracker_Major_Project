# Freelance Desk - Beginner JDBC & Servlets Guide

## 1. System Architecture

```text
React Frontend (Vite)
        │
        │ HTTP Requests (JSON via fetch API)
        ▼
Java Servlets (HttpServlet)
  [LoginServlet, SignupServlet, ProjectsServlet, HistoryServlet]
        │
        │ JDBC (Connection, PreparedStatement, ResultSet)
        ▼
MySQL Database (freelance_db)
  [users table, projects table, deleted_projects table]
```

---

## 2. Java Servlets Implementation

Each endpoint is handled by an `HttpServlet` subclass:

1. **`LoginServlet.java` (`extends HttpServlet`)**:
   - Handles `doPost`: reads `email` and `password` from request JSON, checks credentials in database, returns user ID and info.
   - Handles `doOptions`: responds with CORS headers for browser preflight checks.

2. **`SignupServlet.java` (`extends HttpServlet`)**:
   - Handles `doPost`: validates form constraints, checks if email exists via JDBC, executes `INSERT INTO users` statement.

3. **`ProjectsServlet.java` (`extends HttpServlet`)**:
   - Handles `doGet`: queries `SELECT ... FROM projects WHERE user_id = ?` and returns JSON array of active projects.
   - Handles `doPost`: parses new project payload, executes `INSERT INTO projects (...) VALUES (...)`.
   - Handles `doPut`: updates `amount_paid` or `project_status` for a project ID using `UPDATE projects SET ... WHERE id = ?`.
   - Handles `doDelete`: moves a project to `deleted_projects` history table via JDBC transaction.

4. **`HistoryServlet.java` (`extends HttpServlet`)**:
   - Handles `doGet`: queries `SELECT ... FROM deleted_projects WHERE user_id = ? ORDER BY deleted_at DESC` and returns JSON array of deleted projects history.

---

## 3. JDBC Best Practices & History Transaction

All database queries use `PreparedStatement` to ensure SQL injection protection.

When a project is deleted, a JDBC transaction ensures atomic transfer to the history table:

```java
public boolean deleteProject(long id) throws SQLException {
    String selectSql = "SELECT ... FROM projects WHERE id = ?";
    String insertSql = "INSERT INTO deleted_projects (original_id, user_id, project_title, client_name, total_amount, amount_paid, starting_date, deadline, project_status, description, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)";
    String deleteSql = "DELETE FROM projects WHERE id = ?";

    try (Connection connection = connect()) {
        connection.setAutoCommit(false);
        try {
            // 1. Fetch current project details
            ...
            // 2. Insert into deleted_projects history table
            ...
            // 3. Remove from active projects table
            ...
            connection.commit();
            return true;
        } catch (SQLException e) {
            connection.rollback();
            throw e;
        } finally {
            connection.setAutoCommit(true);
        }
    }
}
```

Try-with-resources statements (`try (...)`) automatically close connections, statements, and result sets to prevent resource leaks.

---

## 4. Frontend State & Persistence

- Visual elements, styles, typography, layout, and components are kept identical.
- Project operations are synced with MySQL through the Servlets:
  - Creating a project saves directly to `projects` table.
  - Editing paid amount or status sends updates to the database via `ProjectsServlet`.
  - Deleting safely moves the row to `deleted_projects` history table.
  - Selecting **History** from the Filter dropdown displays the user's deleted projects with their original details and deletion timestamp.
