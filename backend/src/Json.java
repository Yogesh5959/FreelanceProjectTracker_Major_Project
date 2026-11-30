import java.util.List;

public class Json {

    public static String getValue(String json, String key) {
        if (json == null) return "";
        String search = "\"" + key + "\"";
        int keyStart = json.indexOf(search);
        if (keyStart == -1) return "";

        int colon = json.indexOf(':', keyStart + search.length());
        if (colon == -1) return "";

        int valStart = colon + 1;
        while (valStart < json.length() && Character.isWhitespace(json.charAt(valStart))) {
            valStart++;
        }
        if (valStart >= json.length()) return "";

        if (json.charAt(valStart) == '"') {
            StringBuilder sb = new StringBuilder();
            boolean escaped = false;
            for (int i = valStart + 1; i < json.length(); i++) {
                char c = json.charAt(i);
                if (escaped) {
                    sb.append(c);
                    escaped = false;
                } else if (c == '\\') {
                    escaped = true;
                } else if (c == '"') {
                    return sb.toString();
                } else {
                    sb.append(c);
                }
            }
            return sb.toString();
        } else {
            int end = valStart;
            while (end < json.length()) {
                char c = json.charAt(end);
                if (c == ',' || c == '}' || c == ']' || Character.isWhitespace(c)) {
                    break;
                }
                end++;
            }
            return json.substring(valStart, end).trim();
        }
    }

    public static double getDouble(String json, String key) {
        String val = getValue(json, key);
        if (val.isEmpty()) return 0.0;
        try {
            return Double.parseDouble(val);
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }

    public static long getLong(String json, String key) {
        String val = getValue(json, key);
        if (val.isEmpty()) return 0L;
        try {
            return Long.parseLong(val);
        } catch (NumberFormatException e) {
            return 0L;
        }
    }

    public static int getInt(String json, String key) {
        String val = getValue(json, key);
        if (val.isEmpty()) return 0;
        try {
            return Integer.parseInt(val);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    public static String response(boolean success, String message) {
        return "{\"success\":" + success + ",\"message\":\"" + escape(message) + "\"}";
    }

    public static String response(boolean success, String message, String extraJsonFields) {
        return "{\"success\":" + success + ",\"message\":\"" + escape(message) + "\"," + extraJsonFields + "}";
    }

    public static String projectToJson(Project p) {
        StringBuilder sb = new StringBuilder();
        sb.append("{");
        sb.append("\"Id\":").append(p.getId()).append(",");
        sb.append("\"user_id\":").append(p.getUserId()).append(",");
        sb.append("\"user_email\":\"").append(escape(p.getUserEmail())).append("\",");
        sb.append("\"ProjectTitle\":\"").append(escape(p.getProjectTitle())).append("\",");
        sb.append("\"ClientName\":\"").append(escape(p.getClientName())).append("\",");
        sb.append("\"ClientMobile\":\"").append(escape(p.getClientMobile())).append("\",");
        sb.append("\"ClientEmail\":\"").append(escape(p.getClientEmail())).append("\",");
        sb.append("\"ClientAddress\":\"").append(escape(p.getClientAddress())).append("\",");
        sb.append("\"TotalAmount\":").append(p.getTotalAmount()).append(",");
        sb.append("\"AmountPaid\":").append(p.getAmountPaid()).append(",");
        sb.append("\"StartingDate\":\"").append(escape(p.getStartingDate() == null ? "" : p.getStartingDate())).append("\",");
        sb.append("\"DeadLine\":\"").append(escape(p.getDeadline() == null ? "" : p.getDeadline())).append("\",");
        sb.append("\"ProjectStatus\":\"").append(escape(p.getProjectStatus() == null ? "Not Started" : p.getProjectStatus())).append("\",");
        sb.append("\"Description\":\"").append(escape(p.getDescription() == null ? "" : p.getDescription())).append("\"");
        if (p.getOriginalId() > 0) {
            sb.append(",\"OriginalId\":").append(p.getOriginalId());
        }
        if (p.getDeletedAt() != null && !p.getDeletedAt().isEmpty()) {
            sb.append(",\"DeletedAt\":\"").append(escape(p.getDeletedAt())).append("\"");
        }
        sb.append("}");
        return sb.toString();
    }

    public static String projectsToJson(List<Project> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(projectToJson(list.get(i)));
        }
        sb.append("]");
        return sb.toString();
    }

    public static String amountHistoryToJson(AmountHistory h) {
        StringBuilder sb = new StringBuilder();
        sb.append("{");
        sb.append("\"Id\":").append(h.getId()).append(",");
        sb.append("\"ProjectId\":").append(h.getProjectId()).append(",");
        sb.append("\"UserId\":").append(h.getUserId()).append(",");
        sb.append("\"ProjectTitle\":\"").append(escape(h.getProjectTitle())).append("\",");
        sb.append("\"ClientName\":\"").append(escape(h.getClientName())).append("\",");
        sb.append("\"PreviousAmount\":").append(h.getPreviousAmount()).append(",");
        sb.append("\"NewAmount\":").append(h.getNewAmount()).append(",");
        sb.append("\"TotalAmount\":").append(h.getTotalAmount()).append(",");
        sb.append("\"UpdatedAt\":\"").append(escape(h.getUpdatedAt() == null ? "" : h.getUpdatedAt())).append("\"");
        sb.append("}");
        return sb.toString();
    }

    public static String amountHistoriesToJson(List<AmountHistory> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append(amountHistoryToJson(list.get(i)));
        }
        sb.append("]");
        return sb.toString();
    }

    public static String generateProjectText(Project p) {
        StringBuilder sb = new StringBuilder();
        sb.append("================================================================================\n");
        sb.append("                         PROJECT DETAILS REPORT\n");
        sb.append("================================================================================\n");
        sb.append("Generated On     : ").append(java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("\n");
        if (p.getOriginalId() > 0) {
            sb.append("Record Type      : Deleted Project Archive (History ID #").append(p.getId()).append(")\n");
            sb.append("Original ID      : #").append(p.getOriginalId()).append("\n");
        } else {
            sb.append("Record Type      : Active Project (ID #").append(p.getId()).append(")\n");
        }
        if (p.getDeletedAt() != null && !p.getDeletedAt().isEmpty()) {
            sb.append("Deleted At       : ").append(p.getDeletedAt()).append("\n");
        }
        sb.append("\n--------------------------------------------------------------------------------\n");
        sb.append("1. PROJECT INFORMATION\n");
        sb.append("--------------------------------------------------------------------------------\n");
        sb.append(String.format("%-18s: %s\n", "Project Title", p.getProjectTitle() != null && !p.getProjectTitle().isEmpty() ? p.getProjectTitle() : "-"));
        sb.append(String.format("%-18s: %s\n", "Project Status", p.getProjectStatus() != null && !p.getProjectStatus().isEmpty() ? p.getProjectStatus() : "-"));
        sb.append(String.format("%-18s: %s\n", "Starting Date", p.getStartingDate() != null && !p.getStartingDate().isEmpty() ? p.getStartingDate() : "-"));
        sb.append(String.format("%-18s: %s\n", "Deadline", p.getDeadline() != null && !p.getDeadline().isEmpty() ? p.getDeadline() : "-"));

        sb.append("\n--------------------------------------------------------------------------------\n");
        sb.append("2. CLIENT DETAILS\n");
        sb.append("--------------------------------------------------------------------------------\n");
        sb.append(String.format("%-18s: %s\n", "Client Name", p.getClientName() != null && !p.getClientName().isEmpty() ? p.getClientName() : "-"));
        sb.append(String.format("%-18s: %s\n", "Mobile Number", p.getClientMobile() != null && !p.getClientMobile().isEmpty() ? p.getClientMobile() : "Not Provided"));
        sb.append(String.format("%-18s: %s\n", "Email Address", p.getClientEmail() != null && !p.getClientEmail().isEmpty() ? p.getClientEmail() : "Not Provided"));
        sb.append(String.format("%-18s: %s\n", "Address", p.getClientAddress() != null && !p.getClientAddress().isEmpty() ? p.getClientAddress() : "Not Provided"));

        double total = p.getTotalAmount();
        double paid = p.getAmountPaid();
        double pending = Math.max(0.0, total - paid);

        sb.append("\n--------------------------------------------------------------------------------\n");
        sb.append("3. FINANCIAL BREAKDOWN\n");
        sb.append("--------------------------------------------------------------------------------\n");
        sb.append(String.format("%-18s: INR %,.2f\n", "Total Contract", total));
        sb.append(String.format("%-18s: INR %,.2f\n", "Amount Paid", paid));
        sb.append(String.format("%-18s: INR %,.2f\n", "Pending Balance", pending));

        sb.append("\n--------------------------------------------------------------------------------\n");
        sb.append("4. PROJECT DESCRIPTION\n");
        sb.append("--------------------------------------------------------------------------------\n");
        if (p.getDescription() != null && !p.getDescription().trim().isEmpty()) {
            sb.append(p.getDescription().trim()).append("\n");
        } else {
            sb.append("No description provided.\n");
        }

        sb.append("\n================================================================================\n");
        sb.append("                    END OF REPORT - FREELANCE DESK\n");
        sb.append("================================================================================\n");
        return sb.toString();
    }

    public static String escape(String text) {
        if (text == null) return "";
        return text.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
