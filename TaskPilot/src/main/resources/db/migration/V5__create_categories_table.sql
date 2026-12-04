CREATE TABLE categories (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NULL,
    name VARCHAR(60) NOT NULL,
    description VARCHAR(255) NULL,
    color VARCHAR(7) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_categories_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uk_categories_user_name UNIQUE (user_id, name)
);

CREATE INDEX idx_categories_user ON categories (user_id);

INSERT INTO categories (user_id, name, description, color, active, created_at, updated_at) VALUES
    (NULL, 'Trabajo', 'Actividades laborales y proyectos', '#1f6f6b', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
    (NULL, 'Estudio', 'Cursos, tareas y aprendizaje', '#3f6fb5', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
    (NULL, 'Personal', 'Asuntos personales', '#8a5fb0', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
    (NULL, 'Salud', 'Bienestar y citas médicas', '#b4452f', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
    (NULL, 'Ejercicio', 'Rutinas y actividad física', '#2f8f5b', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
    (NULL, 'Hogar', 'Casa, compras y mantenimiento', '#c98a1b', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
    (NULL, 'Finanzas', 'Pagos, presupuestos y ahorro', '#5f6b7a', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)),
    (NULL, 'Otros', 'Sin clasificación específica', '#7b8f8c', TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6));

ALTER TABLE tasks ADD COLUMN category_id BIGINT NULL;
ALTER TABLE tasks ADD CONSTRAINT fk_tasks_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL;
CREATE INDEX idx_tasks_category ON tasks (category_id);
