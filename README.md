# Freelance Desk - Beginner JDBC & Servlets Project

Freelance Desk is a freelance project management web application built with:

- **React + Vite** for the frontend
- **Recharts** for interactive visual analytics on the dashboard
- **Java Servlets (`HttpServlet`)** for the backend API
- **JDBC (`PreparedStatement`)** for connecting Java Servlets to MySQL
- **MySQL** for persistent storage of users, projects, and deleted projects history

---

## Project Structure

```text
src/
  App.jsx              Main client router
  Login.jsx            Login page with user authentication
  Signup.jsx           Signup page
  Home.jsx             Dashboard with summary metrics, search & filters
  History.jsx          Dedicated Deleted Projects History view
  NewProject.jsx       Create a project and save to MySQL via JDBC
  DisplayItems.jsx     Display project cards, edit amount, change status, delete project & history details
  Header.jsx           Top navigation (Projects, History, New Project +, Logout)
  Search.jsx           Search input
  ProjectDetails.jsx   Dashboard summary stat cards
  ProjectsData.jsx     Context providing live project data and history synced with Servlets
  index.css            All frontend styling

backend/src/
  Main.java            Embedded Tomcat launcher hosting the Servlets
  LoginServlet.java    HttpServlet handling POST /api/login
  SignupServlet.java   HttpServlet handling POST /api/signup
  ProjectsServlet.java HttpServlet handling GET, POST, PUT, DELETE /api/projects
  HistoryServlet.java  HttpServlet handling GET /api/history
  Database.java        JDBC data access layer (PreparedStatement queries & history transactions)
  Project.java         Project POJO model
  PasswordUtil.java    Simple password verification
  Json.java            Lightweight JSON serialization and parsing

backend/WebContent/WEB-INF/
  web.xml              Standard deployment descriptor for external Tomcat / WAR

backend/
  database.sql         MySQL schema creating users, projects, and deleted_projects tables
  db.properties        Database credentials and port
  compile.bat          Script to compile all Java source files
  run.bat              Script to compile and launch the Servlet backend
  run.sh               Bash runner for Linux / macOS
  lib/                 Contains MySQL Connector/J & Tomcat Embed servlet container
```

---

## Database Architecture

Run `backend/database.sql` in MySQL to initialize:

1. **`users` Table:**
   - `id`: Auto-increment primary key
   - `user_name`: Name of user
   - `email`: Unique email address
   - `password`: Stored password
   - `created_at`: Account creation timestamp

2. **`projects` Table:**
   - `id`: Auto-increment primary key
   - `user_id`: Foreign key linking project to user
   - `project_title`: Title of freelance project
   - `client_name`: Client name
   - `total_amount`: Total contract amount
   - `amount_paid`: Received payment amount
   - `starting_date`: Start date
   - `deadline`: Delivery deadline
   - `project_status`: Project status (`Not Started`, `Pending`, `Completed`)
   - `description`: Optional notes
   - `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`

3. **`deleted_projects` Table (History):**
   - `history_id`: Auto-increment primary key
   - `original_id`: Original project ID before deletion
   - `user_id`: Foreign key linking project to user
   - `project_title`: Original project title
   - `client_name`: Original client name
   - `total_amount`: Contract amount
   - `amount_paid`: Amount paid up to deletion
   - `starting_date`: Start date
   - `deadline`: Delivery deadline
   - `project_status`: Status at time of deletion
   - `description`: Notes
   - `deleted_at`: Timestamp recording exact date & time when project was deleted
   - `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`

4. **`amount_history` Table:**
   - `id`: Auto-increment primary key
   - `project_id`: Foreign key / reference to original project
   - `user_id`: Foreign key linking record to user
   - `project_title`: Project title at time of update
   - `client_name`: Client name
   - `previous_amount`: Previous paid amount before the update
   - `new_amount`: Updated paid amount
   - `total_amount`: Total project contract amount
   - `updated_at`: Timestamp recording exact date & time when amount was updated
   - `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`

---

## Servlets & Endpoints

| Servlet | Path | Method | Purpose |
|---|---|---|---|
| `SignupServlet` | `/api/signup` | `POST` | Validates details and creates new user in MySQL via JDBC |
| `LoginServlet` | `/api/login` | `POST` | Validates credentials against MySQL via JDBC and starts session |
| `ProjectsServlet` | `/api/projects` | `GET` | Fetches all active projects for the logged-in user from MySQL |
| `ProjectsServlet` | `/api/projects` | `POST` | Inserts a new project into MySQL using JDBC PreparedStatement |
| `ProjectsServlet` | `/api/projects` | `PUT` | Updates project paid amount or status in MySQL via JDBC |
| `ProjectsServlet` | `/api/projects` | `DELETE` | Moves a project to `deleted_projects` history table via JDBC transaction |
| `HistoryServlet` | `/api/history` | `GET` | Fetches all deleted projects history for the logged-in user from MySQL |

---

## Deleted Projects History

When a project is deleted:
1. `DELETE /api/projects?id=<id>` is executed.
2. In `Database.java`, a JDBC transaction reads the project record, inserts it into `deleted_projects` preserving original details and stamping `deleted_at = CURRENT_TIMESTAMP`, and removes it from `projects`.
3. In the frontend Home dashboard, selecting **History** from the Filter dropdown displays all deleted projects with their original details and deletion timestamp.

---

## How to Run

### Step 1: Initialize MySQL Database

Open `backend/database.sql` in MySQL Workbench (or CLI) and execute it:

```sql
SOURCE backend/database.sql;
```

### Step 2: Configure MySQL Password

Open `backend/db.properties` and verify your credentials:

```properties
db.url=jdbc:mysql://localhost:3306/freelance_db
db.user=root
db.password=your_mysql_password
server.port=8080
```

### Step 3: Run the Java Servlets Backend

In a terminal, navigate to `backend/`:

**Windows:**
```bat
run.bat
```

**Mac / Linux:**
```bash
./run.sh
```

You should see:
```text
MySQL connection successful.
=================================================
  Java Servlet & JDBC Backend Server Started
  Running at: http://localhost:8080
=================================================
```

### Step 4: Run the React Frontend

In another terminal, from the project root:

```bash
npm install
npm run dev
```

Open the URL shown by Vite (typically `http://localhost:5173`).
