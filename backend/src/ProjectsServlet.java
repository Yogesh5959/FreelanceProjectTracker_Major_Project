import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

public class ProjectsServlet extends HttpServlet {
    private final Database database;

    public ProjectsServlet(Database database) {
        this.database = database;
    }

    @Override
    protected void doOptions(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setStatus(HttpServletResponse.SC_OK);
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setContentType("application/json; charset=UTF-8");

        try {
            int userId = resolveUserId(req);
            if (userId <= 0) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "User identification is required"));
                return;
            }

            String type = req.getParameter("type");
            boolean isHistory = "history".equalsIgnoreCase(type) || "true".equalsIgnoreCase(req.getParameter("history"));

            List<Project> projects;
            if (isHistory) {
                projects = database.getDeletedProjects(userId);
            } else {
                projects = database.getProjects(userId);
            }

            sendRawJson(resp, HttpServletResponse.SC_OK, Json.projectsToJson(projects));

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, Json.response(false, "Server error: " + e.getMessage()));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setContentType("application/json; charset=UTF-8");

        try {
            String body = readBody(req);
            String userEmail = Json.getValue(body, "user_email").trim().toLowerCase();
            int userId = Json.getInt(body, "user_id");

            if (userId <= 0 && !userEmail.isEmpty()) {
                userId = database.getUserIdByEmail(userEmail);
            }
            if (userId <= 0) {
                userId = resolveUserId(req);
            }

            if (userId <= 0) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "User email or ID is required"));
                return;
            }

            String title = Json.getValue(body, "ProjectTitle").trim();
            String client = Json.getValue(body, "ClientName").trim();
            String clientMobile = Json.getValue(body, "ClientMobile").trim();
            if (clientMobile.isEmpty()) {
                clientMobile = Json.getValue(body, "client_mobile").trim();
            }
            String clientEmail = Json.getValue(body, "ClientEmail").trim();
            if (clientEmail.isEmpty()) {
                clientEmail = Json.getValue(body, "client_email").trim();
            }
            String clientAddress = Json.getValue(body, "ClientAddress").trim();
            if (clientAddress.isEmpty()) {
                clientAddress = Json.getValue(body, "client_address").trim();
            }
            double total = Json.getDouble(body, "TotalAmount");
            double paid = Json.getDouble(body, "AmountPaid");
            String start = Json.getValue(body, "StartingDate").trim();
            String deadline = Json.getValue(body, "DeadLine").trim();
            String status = Json.getValue(body, "ProjectStatus").trim();
            String description = Json.getValue(body, "Description").trim();

            if (status.isEmpty()) {
                status = "Not Started";
            }

            if (title.length() < 5) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Project title should have at least 5 characters"));
                return;
            }

            if (client.length() < 3) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Client name should have at least 3 characters"));
                return;
            }

            if (total <= 0) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Total amount must be greater than 0"));
                return;
            }

            if (paid < 0 || paid > total) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Paid amount must be between 0 and total amount"));
                return;
            }

            if (!start.isEmpty() && !deadline.isEmpty() && deadline.compareTo(start) < 0) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Deadline cannot be before the starting date"));
                return;
            }

            Project project = new Project(0, userId, userEmail, title, client, clientMobile, clientEmail, clientAddress, total, paid, start, deadline, status, description);
            long id = database.createProject(project);

            String extra = "\"project\":" + Json.projectToJson(project);
            sendJson(resp, HttpServletResponse.SC_CREATED, Json.response(true, "Project created successfully", extra));

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, Json.response(false, "Server error: " + e.getMessage()));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setContentType("application/json; charset=UTF-8");

        try {
            String body = readBody(req);
            long id = Json.getLong(body, "Id");
            if (id == 0) {
                String paramId = req.getParameter("id");
                if (paramId != null && !paramId.isEmpty()) {
                    id = Long.parseLong(paramId);
                }
            }

            if (id == 0) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Project ID is required"));
                return;
            }

            String addAmountStr = Json.getValue(body, "AddAmount");
            String amountPaidStr = Json.getValue(body, "AmountPaid");
            if (!addAmountStr.isEmpty()) {
                double addAmount = Double.parseDouble(addAmountStr);
                database.addProjectAmount(id, addAmount);
            } else if (!amountPaidStr.isEmpty()) {
                double newAmount = Double.parseDouble(amountPaidStr);
                database.updateProjectAmount(id, newAmount);
            }

            String newStatus = Json.getValue(body, "ProjectStatus");
            if (!newStatus.isEmpty()) {
                database.updateProjectStatus(id, newStatus);
            }

            String startingDate = Json.getValue(body, "StartingDate");
            String deadline = Json.getValue(body, "DeadLine");
            if (deadline.isEmpty()) {
                deadline = Json.getValue(body, "deadline");
            }
            if (startingDate.isEmpty()) {
                startingDate = Json.getValue(body, "starting_date");
            }
            if (!startingDate.isEmpty() || !deadline.isEmpty()) {
                database.updateProjectDates(id, startingDate, deadline);
            }

            sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "Project updated successfully"));

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, Json.response(false, "Server error: " + e.getMessage()));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setContentType("application/json; charset=UTF-8");

        try {
            long id = 0;
            String paramId = req.getParameter("id");
            if (paramId != null && !paramId.isEmpty()) {
                id = Long.parseLong(paramId);
            } else {
                String pathInfo = req.getPathInfo();
                if (pathInfo != null && pathInfo.length() > 1) {
                    try {
                        id = Long.parseLong(pathInfo.substring(1));
                    } catch (NumberFormatException ignored) {
                    }
                }
            }

            if (id == 0) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Project ID is required"));
                return;
            }

            boolean deleted = database.deleteProject(id);
            if (deleted) {
                sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "Project deleted and moved to history"));
            } else {
                sendJson(resp, HttpServletResponse.SC_NOT_FOUND, Json.response(false, "Project not found"));
            }

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, Json.response(false, "Server error: " + e.getMessage()));
        }
    }

    private int resolveUserId(HttpServletRequest req) {
        String idParam = req.getParameter("user_id");
        if (idParam == null || idParam.trim().isEmpty()) {
            idParam = req.getHeader("user-id");
        }
        if (idParam != null && !idParam.trim().isEmpty()) {
            try {
                return Integer.parseInt(idParam.trim());
            } catch (NumberFormatException ignored) {
            }
        }

        String email = req.getParameter("user_email");
        if (email == null || email.trim().isEmpty()) {
            email = req.getHeader("user-email");
        }
        if (email != null && !email.trim().isEmpty()) {
            try {
                return database.getUserIdByEmail(email.trim().toLowerCase());
            } catch (Exception ignored) {
            }
        }
        return -1;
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

    private void setCorsHeaders(HttpServletResponse resp) {
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type, user-email, user-id");
    }

    private void sendJson(HttpServletResponse resp, int statusCode, String json) throws IOException {
        resp.setStatus(statusCode);
        try (PrintWriter out = resp.getWriter()) {
            out.print(json);
            out.flush();
        }
    }

    private void sendRawJson(HttpServletResponse resp, int statusCode, String json) throws IOException {
        resp.setStatus(statusCode);
        try (PrintWriter out = resp.getWriter()) {
            out.print(json);
            out.flush();
        }
    }
}
