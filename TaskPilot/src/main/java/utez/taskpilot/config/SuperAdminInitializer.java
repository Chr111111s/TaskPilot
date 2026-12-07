package utez.taskpilot.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import utez.taskpilot.service.SuperAdminService;

@Component
public class SuperAdminInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SuperAdminInitializer.class);

    private final SuperAdminService superAdminService;
    private final String name;
    private final String email;
    private final String password;

    public SuperAdminInitializer(
            SuperAdminService superAdminService,
            @Value("${app.superadmin.name:}") String name,
            @Value("${app.superadmin.email:}") String email,
            @Value("${app.superadmin.password:}") String password
    ) {
        this.superAdminService = superAdminService;
        this.name = name;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (superAdminService.initialize(name, email, password)) {
            log.info("Se creó el SUPERADMIN inicial configurado por variables de entorno.");
        }
    }
}
