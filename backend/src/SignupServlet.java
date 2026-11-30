import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;

public class SignupServlet extends HttpServlet {
    private final Database database;

    public SignupServlet(Database database) {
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
            String name = Json.getValue(body, "user_name").trim();
            String email = Json.getValue(body, "email").trim().toLowerCase();
            String password = Json.getValue(body, "password");

            if (name.isEmpty() || email.isEmpty() || password.isEmpty()) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Enter username, email and password"));
                return;
            }

            if (name.length() < 3 || name.length() > 20) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "User name should be between 3 and 20 characters"));
                return;
            }

            if (!email.endsWith("@gmail.com")) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Use a Gmail address"));
                return;
            }

            if (password.length() < 6) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Password should have at least 6 characters"));
                return;
            }

            if (database.emailExists(email)) {
                sendJson(resp, HttpServletResponse.SC_CONFLICT, Json.response(false, "Email already registered"));
                return;
            }

            database.createUser(name, email, PasswordUtil.savePassword(password));
            sendJson(resp, HttpServletResponse.SC_CREATED, Json.response(true, "Signup successful"));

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

