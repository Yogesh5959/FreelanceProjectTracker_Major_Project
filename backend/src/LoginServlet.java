import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;

public class LoginServlet extends HttpServlet {
    private final Database database;

    public LoginServlet(Database database) {
        this.database = database;
    }

    @Override
    protected void doOptions(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setStatus(HttpServletResponse.SC_OK);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setContentType("application/json; charset=UTF-8");

        try {
            String body = readBody(req);
            String email = Json.getValue(body, "email").trim().toLowerCase();
            String password = Json.getValue(body, "password");

            if (email.isEmpty() || password.isEmpty()) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Enter email and password"));
                return;
            }

            String savedPassword = database.getPassword(email);
            if (savedPassword == null) {
                sendJson(resp, HttpServletResponse.SC_UNAUTHORIZED, Json.response(false, "Email not found"));
                return;
            }

            if (!PasswordUtil.checkPassword(password, savedPassword)) {
                sendJson(resp, HttpServletResponse.SC_UNAUTHORIZED, Json.response(false, "Password is not correct"));
                return;
            }

            String userName = database.getUserName(email);
            int userId = database.getUserIdByEmail(email);
            String extra = "\"id\":" + userId + ",\"email\":\"" + Json.escape(email) + "\",\"user_name\":\"" + Json.escape(userName) + "\"";
            sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "Login successful", extra));

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, Json.response(false, "Server error: " + e.getMessage()));
        }
    }

    private void setCorsHeaders(HttpServletResponse resp) {
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type, user-email, user-id");
    }

    private String readBody(HttpServletRequest req) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = req.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }
        return sb.toString();
    }

    private void sendJson(HttpServletResponse resp, int statusCode, String json) throws IOException {
        resp.setStatus(statusCode);
        try (PrintWriter out = resp.getWriter()) {
            out.print(json);
            out.flush();
        }
    }
}

