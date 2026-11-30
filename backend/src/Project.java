public class Project {
    private long id;
    private long originalId;
    private int userId;
    private String userEmail;
    private String projectTitle;
    private String clientName;
    private String clientMobile = "";
    private String clientEmail = "";
    private String clientAddress = "";
    private double totalAmount;
    private double amountPaid;
    private String startingDate;
    private String deadline;
    private String projectStatus;
    private String description;
    private String deletedAt;

    public Project() {
    }

    public Project(long id, int userId, String userEmail, String projectTitle, String clientName,
                   double totalAmount, double amountPaid, String startingDate,
                   String deadline, String projectStatus, String description) {
        this(id, userId, userEmail, projectTitle, clientName, "", "", "", totalAmount, amountPaid, startingDate, deadline, projectStatus, description);
    }

    public Project(long id, int userId, String userEmail, String projectTitle, String clientName,
                   String clientMobile, String clientEmail, String clientAddress,
                   double totalAmount, double amountPaid, String startingDate,
                   String deadline, String projectStatus, String description) {
        this.id = id;
        this.userId = userId;
        this.userEmail = userEmail;
        this.projectTitle = projectTitle;
        this.clientName = clientName;
        this.clientMobile = clientMobile != null ? clientMobile : "";
        this.clientEmail = clientEmail != null ? clientEmail : "";
        this.clientAddress = clientAddress != null ? clientAddress : "";
        this.totalAmount = totalAmount;
        this.amountPaid = amountPaid;
        this.startingDate = startingDate;
        this.deadline = deadline;
        this.projectStatus = projectStatus;
        this.description = description;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public long getOriginalId() {
        return originalId;
    }

    public void setOriginalId(long originalId) {
        this.originalId = originalId;
    }

    public int getUserId() {
        return userId;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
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

    public String getClientMobile() {
        return clientMobile == null ? "" : clientMobile;
    }

    public void setClientMobile(String clientMobile) {
        this.clientMobile = clientMobile == null ? "" : clientMobile;
    }

    public String getClientEmail() {
        return clientEmail == null ? "" : clientEmail;
    }

    public void setClientEmail(String clientEmail) {
        this.clientEmail = clientEmail == null ? "" : clientEmail;
    }

    public String getClientAddress() {
        return clientAddress == null ? "" : clientAddress;
    }

    public void setClientAddress(String clientAddress) {
        this.clientAddress = clientAddress == null ? "" : clientAddress;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public double getAmountPaid() {
        return amountPaid;
    }

    public void setAmountPaid(double amountPaid) {
        this.amountPaid = amountPaid;
    }

    public String getStartingDate() {
        return startingDate;
    }

    public void setStartingDate(String startingDate) {
        this.startingDate = startingDate;
    }

    public String getDeadline() {
        return deadline;
    }

    public void setDeadline(String deadline) {
        this.deadline = deadline;
    }

    public String getProjectStatus() {
        return projectStatus;
    }

    public void setProjectStatus(String projectStatus) {
        this.projectStatus = projectStatus;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(String deletedAt) {
        this.deletedAt = deletedAt;
    }
}
