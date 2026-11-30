import java.io.FileInputStream;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Properties;

public class Database {
    private final String url;
    private final String user;
    private final String password;

    public Database(String propertiesFile) throws IOException {
        Properties properties = new Properties();

        try (FileInputStream input = new FileInputStream(propertiesFile)) {
            properties.load(input);
        }

        url = properties.getProperty("db.url");
        user = properties.getProperty("db.user");
        password = properties.getProperty("db.password");
    }

    private Connection connect() throws SQLException {
        return DriverManager.getConnection(url, user, password);
    }

    public void testConnection() throws SQLException {
        try (Connection connection = connect()) {
            System.out.println("MySQL connection successful.");
        }
        initTables();
    }

    public void initTables() {
        String sql = "CREATE TABLE IF NOT EXISTS amount_history ("
                   + "id INT AUTO_INCREMENT PRIMARY KEY, "
                   + "project_id INT NOT NULL, "
                   + "user_id INT NOT NULL, "
                   + "project_title VARCHAR(150) NOT NULL, "
                   + "client_name VARCHAR(100) NOT NULL, "
                   + "previous_amount DECIMAL(12, 2) NOT NULL, "
                   + "new_amount DECIMAL(12, 2) NOT NULL, "
                   + "total_amount DECIMAL(12, 2) NOT NULL, "
                   + "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                   + ")";
        try (Connection connection = connect();
             Statement statement = connection.createStatement()) {
            statement.execute(sql);

            // Automatically ensure client details columns exist in projects & deleted_projects
            ensureColumnExists(connection, "projects", "client_mobile", "VARCHAR(25) DEFAULT ''");
            ensureColumnExists(connection, "projects", "client_email", "VARCHAR(100) DEFAULT ''");
            ensureColumnExists(connection, "projects", "client_address", "TEXT");

            ensureColumnExists(connection, "deleted_projects", "client_mobile", "VARCHAR(25) DEFAULT ''");
            ensureColumnExists(connection, "deleted_projects", "client_email", "VARCHAR(100) DEFAULT ''");
            ensureColumnExists(connection, "deleted_projects", "client_address", "TEXT");
        } catch (SQLException e) {
            System.err.println("Note on initializing amount_history / client details columns: " + e.getMessage());
        }
    }

    private void ensureColumnExists(Connection connection, String table, String column, String colDef) {
        try {
            String checkSql = "SELECT COUNT(*) FROM information_schema.COLUMNS "
                            + "WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?";
            try (PreparedStatement ps = connection.prepareStatement(checkSql)) {
                ps.setString(1, table);
                ps.setString(2, column);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next() && rs.getInt(1) == 0) {
                        try (Statement alter = connection.createStatement()) {
                            alter.execute("ALTER TABLE " + table + " ADD COLUMN " + column + " " + colDef);
                        }
                    }
                }
            }
        } catch (SQLException ex) {
            System.err.println("Note on ensuring column " + column + " in " + table + ": " + ex.getMessage());
        }
    }

    public boolean emailExists(String email) throws SQLException {
        String sql = "SELECT id FROM users WHERE LOWER(email) = LOWER(?)";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, email.trim());

            try (ResultSet result = statement.executeQuery()) {
                return result.next();
            }
        }
    }

    public void createUser(String name, String email, String password) throws SQLException {
        String sql = "INSERT INTO users (user_name, email, password) VALUES (?, ?, ?)";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, name.trim());
            statement.setString(2, email.trim().toLowerCase());
            statement.setString(3, password);
            statement.executeUpdate();
        }
    }

    public String getPassword(String email) throws SQLException {
        String sql = "SELECT password FROM users WHERE LOWER(email) = LOWER(?)";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, email.trim());

            try (ResultSet result = statement.executeQuery()) {
                if (result.next()) {
                    return result.getString("password");
                }
                return null;
            }
        }
    }

    public String getUserName(String email) throws SQLException {
        String sql = "SELECT user_name FROM users WHERE LOWER(email) = LOWER(?)";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, email.trim());

            try (ResultSet result = statement.executeQuery()) {
                if (result.next()) {
                    return result.getString("user_name");
                }
                return "";
            }
        }
    }

    public int getUserIdByEmail(String email) throws SQLException {
        String sql = "SELECT id FROM users WHERE LOWER(email) = LOWER(?)";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, email.trim());

            try (ResultSet result = statement.executeQuery()) {
                if (result.next()) {
                    return result.getInt("id");
                }
                return -1;
            }
        }
    }

    public String getUserEmailById(int userId) throws SQLException {
        String sql = "SELECT email FROM users WHERE id = ?";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);

            try (ResultSet result = statement.executeQuery()) {
                if (result.next()) {
                    return result.getString("email");
                }
                return "";
            }
        }
    }

    public List<Project> getProjects(int userId) throws SQLException {
        List<Project> list = new ArrayList<>();
        String sql = "SELECT id, user_id, project_title, client_name, client_mobile, client_email, client_address, total_amount, "
                   + "amount_paid, starting_date, deadline, project_status, description "
                   + "FROM projects WHERE user_id = ? ORDER BY id DESC";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);

            try (ResultSet rs = statement.executeQuery()) {
                while (rs.next()) {
                    Project p = new Project();
                    p.setId(rs.getLong("id"));
                    p.setUserId(rs.getInt("user_id"));
                    p.setProjectTitle(rs.getString("project_title"));
                    p.setClientName(rs.getString("client_name"));
                    p.setClientMobile(rs.getString("client_mobile"));
                    p.setClientEmail(rs.getString("client_email"));
                    p.setClientAddress(rs.getString("client_address"));
                    p.setTotalAmount(rs.getDouble("total_amount"));
                    p.setAmountPaid(rs.getDouble("amount_paid"));
                    p.setStartingDate(rs.getString("starting_date"));
                    p.setDeadline(rs.getString("deadline"));
                    p.setProjectStatus(rs.getString("project_status"));
                    p.setDescription(rs.getString("description"));
                    list.add(p);
                }
            }
        }
        return list;
    }

    public List<Project> getProjectsByUserEmail(String email) throws SQLException {
        int userId = getUserIdByEmail(email);
        if (userId <= 0) {
            return new ArrayList<>();
        }
        return getProjects(userId);
    }

    public Project getDeletedProjectById(int userId, long historyId) throws SQLException {
        String sql = "SELECT history_id, original_id, user_id, project_title, client_name, client_mobile, client_email, client_address, total_amount, "
                   + "amount_paid, starting_date, deadline, project_status, description, deleted_at "
                   + "FROM deleted_projects WHERE user_id = ? AND history_id = ?";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);
            statement.setLong(2, historyId);

            try (ResultSet rs = statement.executeQuery()) {
                if (rs.next()) {
                    Project p = new Project();
                    p.setId(rs.getLong("history_id"));
                    p.setOriginalId(rs.getLong("original_id"));
                    p.setUserId(rs.getInt("user_id"));
                    p.setProjectTitle(rs.getString("project_title"));
                    p.setClientName(rs.getString("client_name"));
                    p.setClientMobile(rs.getString("client_mobile"));
                    p.setClientEmail(rs.getString("client_email"));
                    p.setClientAddress(rs.getString("client_address"));
                    p.setTotalAmount(rs.getDouble("total_amount"));
                    p.setAmountPaid(rs.getDouble("amount_paid"));
                    p.setStartingDate(rs.getString("starting_date"));
                    p.setDeadline(rs.getString("deadline"));
                    p.setProjectStatus(rs.getString("project_status"));
                    p.setDescription(rs.getString("description"));
                    p.setDeletedAt(rs.getString("deleted_at"));
                    return p;
                }
            }
        }
        return null;
    }

    public long createProject(Project project) throws SQLException {
        if (project.getUserId() <= 0 && project.getUserEmail() != null && !project.getUserEmail().isEmpty()) {
            int resolvedId = getUserIdByEmail(project.getUserEmail());
            if (resolvedId > 0) {
                project.setUserId(resolvedId);
            }
        }

        String sql = "INSERT INTO projects (user_id, project_title, client_name, client_mobile, client_email, client_address, total_amount, "
                   + "amount_paid, starting_date, deadline, project_status, description) "
                   + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            statement.setInt(1, project.getUserId());
            statement.setString(2, project.getProjectTitle());
            statement.setString(3, project.getClientName());
            statement.setString(4, project.getClientMobile());
            statement.setString(5, project.getClientEmail());
            statement.setString(6, project.getClientAddress());
            statement.setDouble(7, project.getTotalAmount());
            statement.setDouble(8, project.getAmountPaid());
            statement.setString(9, project.getStartingDate());
            statement.setString(10, project.getDeadline());
            statement.setString(11, project.getProjectStatus());
            statement.setString(12, project.getDescription());

            statement.executeUpdate();

            try (ResultSet generatedKeys = statement.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    long id = generatedKeys.getLong(1);
                    project.setId(id);
                    return id;
                }
            }
        }
        return 0;
    }

    public boolean updateProjectAmount(long id, double amountPaid) throws SQLException {
        String selectSql = "SELECT user_id, project_title, client_name, total_amount, amount_paid FROM projects WHERE id = ?";
        String updateSql = "UPDATE projects SET amount_paid = ? WHERE id = ?";
        String insertHistorySql = "INSERT INTO amount_history (project_id, user_id, project_title, client_name, previous_amount, new_amount, total_amount, updated_at) "
                                + "VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)";

        try (Connection connection = connect()) {
            connection.setAutoCommit(false);
            try {
                int userId;
                String projectTitle;
                String clientName;
                double totalAmount;
                double previousAmount;

                try (PreparedStatement selectStmt = connection.prepareStatement(selectSql)) {
                    selectStmt.setLong(1, id);
                    try (ResultSet rs = selectStmt.executeQuery()) {
                        if (!rs.next()) {
                            connection.rollback();
                            return false;
                        }
                        userId = rs.getInt("user_id");
                        projectTitle = rs.getString("project_title");
                        clientName = rs.getString("client_name");
                        totalAmount = rs.getDouble("total_amount");
                        previousAmount = rs.getDouble("amount_paid");
                    }
                }

                try (PreparedStatement updateStmt = connection.prepareStatement(updateSql)) {
                    updateStmt.setDouble(1, amountPaid);
                    updateStmt.setLong(2, id);
                    updateStmt.executeUpdate();
                }

                try (PreparedStatement historyStmt = connection.prepareStatement(insertHistorySql)) {
                    historyStmt.setLong(1, id);
                    historyStmt.setInt(2, userId);
                    historyStmt.setString(3, projectTitle);
                    historyStmt.setString(4, clientName);
                    historyStmt.setDouble(5, previousAmount);
                    historyStmt.setDouble(6, amountPaid);
                    historyStmt.setDouble(7, totalAmount);
                    historyStmt.executeUpdate();
                }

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

    public boolean addProjectAmount(long id, double amountToAdd) throws SQLException {
        String selectSql = "SELECT amount_paid FROM projects WHERE id = ?";
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(selectSql)) {
            statement.setLong(1, id);
            try (ResultSet rs = statement.executeQuery()) {
                if (rs.next()) {
                    double currentPaid = rs.getDouble("amount_paid");
                    return updateProjectAmount(id, currentPaid + amountToAdd);
                }
            }
        }
        return false;
    }

    public boolean updateProjectStatus(long id, String status) throws SQLException {
        String sql = "UPDATE projects SET project_status = ? WHERE id = ?";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, status);
            statement.setLong(2, id);
            return statement.executeUpdate() > 0;
        }
    }

    public boolean updateProjectDates(long id, String startingDate, String deadline) throws SQLException {
        StringBuilder sql = new StringBuilder("UPDATE projects SET ");
        List<String> setClauses = new ArrayList<>();
        if (startingDate != null && !startingDate.trim().isEmpty()) {
            setClauses.add("starting_date = ?");
        }
        if (deadline != null && !deadline.trim().isEmpty()) {
            setClauses.add("deadline = ?");
        }
        if (setClauses.isEmpty()) {
            return false;
        }
        sql.append(String.join(", ", setClauses));
        sql.append(" WHERE id = ?");

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql.toString())) {
            int idx = 1;
            if (startingDate != null && !startingDate.trim().isEmpty()) {
                statement.setString(idx++, startingDate.trim());
            }
            if (deadline != null && !deadline.trim().isEmpty()) {
                statement.setString(idx++, deadline.trim());
            }
            statement.setLong(idx, id);
            return statement.executeUpdate() > 0;
        }
    }

    public boolean deleteProject(long id) throws SQLException {
        String selectSql = "SELECT id, user_id, project_title, client_name, client_mobile, client_email, client_address, total_amount, "
                         + "amount_paid, starting_date, deadline, project_status, description "
                         + "FROM projects WHERE id = ?";
        String insertSql = "INSERT INTO deleted_projects (original_id, user_id, project_title, client_name, client_mobile, client_email, client_address, "
                         + "total_amount, amount_paid, starting_date, deadline, project_status, description, deleted_at) "
                         + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)";
        String deleteSql = "DELETE FROM projects WHERE id = ?";

        try (Connection connection = connect()) {
            connection.setAutoCommit(false);
            try {
                long origId;
                int userId;
                String title;
                String client;
                String mobile;
                String email;
                String address;
                double total;
                double paid;
                String start;
                String deadline;
                String status;
                String description;

                try (PreparedStatement selectStmt = connection.prepareStatement(selectSql)) {
                    selectStmt.setLong(1, id);
                    try (ResultSet rs = selectStmt.executeQuery()) {
                        if (!rs.next()) {
                            connection.rollback();
                            return false;
                        }
                        origId = rs.getLong("id");
                        userId = rs.getInt("user_id");
                        title = rs.getString("project_title");
                        client = rs.getString("client_name");
                        mobile = rs.getString("client_mobile");
                        email = rs.getString("client_email");
                        address = rs.getString("client_address");
                        total = rs.getDouble("total_amount");
                        paid = rs.getDouble("amount_paid");
                        start = rs.getString("starting_date");
                        deadline = rs.getString("deadline");
                        status = rs.getString("project_status");
                        description = rs.getString("description");
                    }
                }

                try (PreparedStatement insertStmt = connection.prepareStatement(insertSql)) {
                    insertStmt.setLong(1, origId);
                    insertStmt.setInt(2, userId);
                    insertStmt.setString(3, title);
                    insertStmt.setString(4, client);
                    insertStmt.setString(5, mobile == null ? "" : mobile);
                    insertStmt.setString(6, email == null ? "" : email);
                    insertStmt.setString(7, address == null ? "" : address);
                    insertStmt.setDouble(8, total);
                    insertStmt.setDouble(9, paid);
                    insertStmt.setString(10, start);
                    insertStmt.setString(11, deadline);
                    insertStmt.setString(12, status);
                    insertStmt.setString(13, description);
                    insertStmt.executeUpdate();
                }

                try (PreparedStatement deleteStmt = connection.prepareStatement(deleteSql)) {
                    deleteStmt.setLong(1, id);
                    deleteStmt.executeUpdate();
                }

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

    public List<Project> getDeletedProjects(int userId) throws SQLException {
        List<Project> list = new ArrayList<>();
        String sql = "SELECT history_id, original_id, user_id, project_title, client_name, client_mobile, client_email, client_address, total_amount, "
                   + "amount_paid, starting_date, deadline, project_status, description, deleted_at "
                   + "FROM deleted_projects WHERE user_id = ? ORDER BY deleted_at DESC, history_id DESC";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);

            try (ResultSet rs = statement.executeQuery()) {
                while (rs.next()) {
                    Project p = new Project();
                    p.setId(rs.getLong("history_id"));
                    p.setOriginalId(rs.getLong("original_id"));
                    p.setUserId(rs.getInt("user_id"));
                    p.setProjectTitle(rs.getString("project_title"));
                    p.setClientName(rs.getString("client_name"));
                    p.setClientMobile(rs.getString("client_mobile"));
                    p.setClientEmail(rs.getString("client_email"));
                    p.setClientAddress(rs.getString("client_address"));
                    p.setTotalAmount(rs.getDouble("total_amount"));
                    p.setAmountPaid(rs.getDouble("amount_paid"));
                    p.setStartingDate(rs.getString("starting_date"));
                    p.setDeadline(rs.getString("deadline"));
                    p.setProjectStatus(rs.getString("project_status"));
                    p.setDescription(rs.getString("description"));
                    p.setDeletedAt(rs.getString("deleted_at"));
                    list.add(p);
                }
            }
        }
        return list;
    }

    public List<Project> getDeletedProjectsByUserEmail(String email) throws SQLException {
        int userId = getUserIdByEmail(email);
        if (userId <= 0) {
            return new ArrayList<>();
        }
        return getDeletedProjects(userId);
    }

    public List<AmountHistory> getAmountHistory(int userId, Long projectId) throws SQLException {
        List<AmountHistory> list = new ArrayList<>();
        String sql = "SELECT id, project_id, user_id, project_title, client_name, previous_amount, new_amount, total_amount, updated_at "
                   + "FROM amount_history WHERE user_id = ?"
                   + (projectId != null && projectId > 0 ? " AND project_id = ?" : "")
                   + " ORDER BY updated_at DESC, id DESC";

        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);
            if (projectId != null && projectId > 0) {
                statement.setLong(2, projectId);
            }

            try (ResultSet rs = statement.executeQuery()) {
                while (rs.next()) {
                    AmountHistory h = new AmountHistory();
                    h.setId(rs.getLong("id"));
                    h.setProjectId(rs.getLong("project_id"));
                    h.setUserId(rs.getInt("user_id"));
                    h.setProjectTitle(rs.getString("project_title"));
                    h.setClientName(rs.getString("client_name"));
                    h.setPreviousAmount(rs.getDouble("previous_amount"));
                    h.setNewAmount(rs.getDouble("new_amount"));
                    h.setTotalAmount(rs.getDouble("total_amount"));
                    h.setUpdatedAt(rs.getString("updated_at"));
                    list.add(h);
                }
            }
        }
        return list;
    }

    public List<AmountHistory> getAmountHistoryByUserEmail(String email, Long projectId) throws SQLException {
        int userId = getUserIdByEmail(email);
        if (userId <= 0) {
            return new ArrayList<>();
        }
        return getAmountHistory(userId, projectId);
    }

    public boolean deleteDeletedProject(int userId, long historyId) throws SQLException {
        String sql = "DELETE FROM deleted_projects WHERE history_id = ? AND user_id = ?";
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, historyId);
            statement.setInt(2, userId);
            return statement.executeUpdate() > 0;
        }
    }

    public boolean deleteAllDeletedProjects(int userId) throws SQLException {
        String sql = "DELETE FROM deleted_projects WHERE user_id = ?";
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setInt(1, userId);
            return statement.executeUpdate() >= 0;
        }
    }

    public boolean deleteAmountHistoryItem(int userId, long id) throws SQLException {
        String sql = "DELETE FROM amount_history WHERE id = ? AND user_id = ?";
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, id);
            statement.setInt(2, userId);
            return statement.executeUpdate() > 0;
        }
    }

    public boolean deleteAllAmountHistory(int userId) throws SQLException {
        String sql = "DELETE FROM amount_history WHERE user_id = ?";
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setInt(1, userId);
            return statement.executeUpdate() >= 0;
        }
    }
}
