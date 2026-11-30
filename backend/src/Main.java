import java.io.File;
import java.io.FileInputStream;
import java.sql.SQLException;
import java.util.Properties;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;

public class Main {
    private static Database database;

    public static void main(String[] args) throws Exception {
        String propertiesFile = args.length > 0 ? args[0] : "db.properties";
        database = new Database(propertiesFile);

        try {
            database.testConnection();
        } catch (SQLException error) {
            System.out.println("Database connection failed: " + error.getMessage());
            System.out.println("Check db.properties and make sure MySQL is running.");
            return;
        }

        Properties properties = new Properties();
        try (FileInputStream input = new FileInputStream(propertiesFile)) {
            properties.load(input);
        }

        int port = Integer.parseInt(properties.getProperty("server.port", "8080"));

        Tomcat tomcat = new Tomcat();
        tomcat.setPort(port);
        tomcat.getConnector(); 

        File baseDir = new File("temp-tomcat");
        if (!baseDir.exists()) {
            baseDir.mkdirs();
        }
        tomcat.setBaseDir(baseDir.getAbsolutePath());

        File docBase = new File(".");
        Context context = tomcat.addContext("", docBase.getAbsolutePath());

        
        LoginServlet loginServlet = new LoginServlet(database);
        Tomcat.addServlet(context, "LoginServlet", loginServlet);
        context.addServletMappingDecoded("/api/login", "LoginServlet");

        SignupServlet signupServlet = new SignupServlet(database);
        Tomcat.addServlet(context, "SignupServlet", signupServlet);
        context.addServletMappingDecoded("/api/signup", "SignupServlet");

        ProjectsServlet projectsServlet = new ProjectsServlet(database);
        Tomcat.addServlet(context, "ProjectsServlet", projectsServlet);
        context.addServletMappingDecoded("/api/projects", "ProjectsServlet");
        context.addServletMappingDecoded("/api/projects/*", "ProjectsServlet");

        HistoryServlet historyServlet = new HistoryServlet(database);
        Tomcat.addServlet(context, "HistoryServlet", historyServlet);
        context.addServletMappingDecoded("/api/history", "HistoryServlet");
        context.addServletMappingDecoded("/api/history/*", "HistoryServlet");
        context.addServletMappingDecoded("/api/amount-history", "HistoryServlet");
        context.addServletMappingDecoded("/api/amount-history/*", "HistoryServlet");

        tomcat.start();

        System.out.println("=================================================");
        System.out.println("  Java Servlet & JDBC Backend Server Started");
        System.out.println("  Running at: http://localhost:" + port);
        System.out.println("  Endpoints:");
        System.out.println("    - POST   /api/signup   (SignupServlet)");
        System.out.println("    - POST   /api/login    (LoginServlet)");
        System.out.println("    - GET    /api/projects (ProjectsServlet)");
        System.out.println("    - POST   /api/projects (ProjectsServlet)");
        System.out.println("    - PUT    /api/projects (ProjectsServlet)");
        System.out.println("    - DELETE /api/projects (ProjectsServlet)");
        System.out.println("    - GET    /api/history  (HistoryServlet)");
        System.out.println("=================================================");

        tomcat.getServer().await();
    }
}
