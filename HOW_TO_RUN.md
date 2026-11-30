# How to run Freelance Desk

## Required software

1. Node.js
2. JDK 17 or newer
3. MySQL Server
4. MySQL Connector/J

## Step 1: MySQL

Run `backend/database.sql` in MySQL Workbench.

## Step 2: JDBC driver

Place your MySQL Connector/J `.jar` file inside `backend/lib/`.

Example:

```text
backend/lib/mysql-connector-j-xxx.jar
```

## Step 3: Database password

Open `backend/db.properties`:

```text
db.user=root
db.password=your_mysql_password
```

Change the password to the password of your MySQL installation.

## Step 4: Run Java backend

Windows:

```bat
cd backend
run.bat
```

Mac/Linux:

```bash
cd backend
./run.sh
```

You should see:

```text
MySQL connection successful.
Backend running at http://localhost:8080
```

## Step 5: Run React frontend

In a new terminal:

```bash
npm install
npm run dev
```

Open the Vite URL in your browser.

## If something does not work

- **No suitable driver:** check that the MySQL JDBC `.jar` is inside `backend/lib`.
- **Access denied:** check `db.properties`.
- **Unknown database:** run `backend/database.sql`.
- **Cannot connect to server on Login/Signup:** start the Java backend first.
