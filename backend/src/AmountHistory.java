public class AmountHistory {
    private long id;
    private long projectId;
    private int userId;
    private String projectTitle;
    private String clientName;
    private double previousAmount;
    private double newAmount;
    private double totalAmount;
    private String updatedAt;

    public AmountHistory() {
    }

    public AmountHistory(long id, long projectId, int userId, String projectTitle, String clientName,
                         double previousAmount, double newAmount, double totalAmount, String updatedAt) {
        this.id = id;
        this.projectId = projectId;
        this.userId = userId;
        this.projectTitle = projectTitle;
        this.clientName = clientName;
        this.previousAmount = previousAmount;
        this.newAmount = newAmount;
        this.totalAmount = totalAmount;
        this.updatedAt = updatedAt;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public long getProjectId() {
        return projectId;
    }

    public void setProjectId(long projectId) {
        this.projectId = projectId;
    }

    public int getUserId() {
        return userId;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public String getProjectTitle() {
        return projectTitle;
    }

    public void setProjectTitle(String projectTitle) {
        this.projectTitle = projectTitle;
    }

    public String getClientName() {
        return clientName;
    }

    public void setClientName(String clientName) {
        this.clientName = clientName;
    }

    public double getPreviousAmount() {
        return previousAmount;
    }

    public void setPreviousAmount(double previousAmount) {
        this.previousAmount = previousAmount;
    }

    public double getNewAmount() {
        return newAmount;
    }

    public void setNewAmount(double newAmount) {
        this.newAmount = newAmount;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }
}
