import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

public class HistoryServlet extends HttpServlet {
    private final Database database;

    public HistoryServlet(Database database) {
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

        try {
            int userId = resolveUserId(req);
            if (userId <= 0) {
                resp.setContentType("application/json; charset=UTF-8");
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "User identification is required"));
                return;
            }

            String type = req.getParameter("type");
            String path = req.getPathInfo();
            String uri = req.getRequestURI();
            boolean isAmount = "amount".equalsIgnoreCase(type)
                    || "amount_history".equalsIgnoreCase(type)
                    || (path != null && path.toLowerCase().contains("amount"))
                    || (uri != null && uri.toLowerCase().contains("amount-history"));

            // Check if user requested text download of a deleted project
            String downloadParam = req.getParameter("download");
            boolean isDownload = "true".equalsIgnoreCase(downloadParam) || "1".equals(downloadParam)
                    || (path != null && path.toLowerCase().contains("download"));

            if (isDownload) {
                String idParam = req.getParameter("id");
                if (idParam == null || idParam.trim().isEmpty()) {
                    idParam = req.getParameter("history_id");
                }
                if (idParam != null && !idParam.trim().isEmpty()) {
                    try {
                        long histId = Long.parseLong(idParam.trim());
                        Project project = database.getDeletedProjectById(userId, histId);
                        if (project != null) {
                            String textReport = Json.generateProjectText(project);
                            String safeTitle = project.getProjectTitle() != null ? project.getProjectTitle().replaceAll("[^a-zA-Z0-9_-]", "_") : "Project";
                            resp.setContentType("text/plain; charset=UTF-8");
                            resp.setHeader("Content-Disposition", "attachment; filename=\"Deleted_Project_" + safeTitle + ".txt\"");
                            try (PrintWriter out = resp.getWriter()) {
                                out.print(textReport);
                                out.flush();
                            }
                            return;
                        } else {
                            resp.setContentType("application/json; charset=UTF-8");
                            sendJson(resp, HttpServletResponse.SC_NOT_FOUND, Json.response(false, "Deleted project not found"));
                            return;
                        }
                    } catch (NumberFormatException e) {
                        resp.setContentType("application/json; charset=UTF-8");
                        sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "Invalid history ID"));
                        return;
                    }
                }
            }

            resp.setContentType("application/json; charset=UTF-8");

            if (isAmount) {
                Long projectId = null;
                String pId = req.getParameter("project_id");
                if (pId == null || pId.trim().isEmpty()) {
                    pId = req.getParameter("projectId");
                }
                if (pId != null && !pId.trim().isEmpty()) {
                    try {
                        projectId = Long.parseLong(pId.trim());
                    } catch (NumberFormatException ignored) {
                    }
                }
                List<AmountHistory> list = database.getAmountHistory(userId, projectId);
                sendRawJson(resp, HttpServletResponse.SC_OK, Json.amountHistoriesToJson(list));
                return;
            }

            List<Project> historyList = database.getDeletedProjects(userId);
            sendRawJson(resp, HttpServletResponse.SC_OK, Json.projectsToJson(historyList));

        } catch (Exception e) {
            e.printStackTrace();
            resp.setContentType("application/json; charset=UTF-8");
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

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCorsHeaders(resp);
        resp.setContentType("application/json; charset=UTF-8");

        try {
            int userId = resolveUserId(req);
            if (userId <= 0) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "User identification is required"));
                return;
            }

            String type = req.getParameter("type");
            String path = req.getPathInfo();
            String uri = req.getRequestURI();
            boolean isAmount = "amount".equalsIgnoreCase(type)
                    || "amount_history".equalsIgnoreCase(type)
                    || (path != null && path.toLowerCase().contains("amount"))
                    || (uri != null && uri.toLowerCase().contains("amount-history"));

            String idParam = req.getParameter("id");
            if (idParam == null || idParam.trim().isEmpty()) {
                idParam = req.getParameter("history_id");
            }

            boolean isAll = "all".equalsIgnoreCase(req.getParameter("all"))
                    || "true".equalsIgnoreCase(req.getParameter("all"))
                    || "all".equalsIgnoreCase(idParam);

            if (isAll) {
                if (isAmount) {
                    database.deleteAllAmountHistory(userId);
                    sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "All amount history cleared successfully"));
                } else if ("deleted".equalsIgnoreCase(type)) {
                    database.deleteAllDeletedProjects(userId);
                    sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "All deleted projects history cleared successfully"));
                } else {
                    database.deleteAllAmountHistory(userId);
                    database.deleteAllDeletedProjects(userId);
                    sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "All history cleared successfully"));
                }
                return;
            }

            if (idParam == null || idParam.trim().isEmpty()) {
                sendJson(resp, HttpServletResponse.SC_BAD_REQUEST, Json.response(false, "History ID or all=true parameter is required"));
                return;
            }

            long id = Long.parseLong(idParam.trim());
            if (isAmount) {
                boolean ok = database.deleteAmountHistoryItem(userId, id);
                if (ok) {
                    sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "Amount history item deleted successfully"));
                } else {
                    sendJson(resp, HttpServletResponse.SC_NOT_FOUND, Json.response(false, "Amount history item not found"));
                }
            } else {
                boolean ok = database.deleteDeletedProject(userId, id);
                if (ok) {
                    sendJson(resp, HttpServletResponse.SC_OK, Json.response(true, "Deleted project history item deleted successfully"));
                } else {
                    sendJson(resp, HttpServletResponse.SC_NOT_FOUND, Json.response(false, "History item not found"));
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, Json.response(false, "Server error: " + e.getMessage()));
        }
    }

    private void setCorsHeaders(HttpServletResponse resp) {
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Allow-Methods", "GET, DELETE, OPTIONS");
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
