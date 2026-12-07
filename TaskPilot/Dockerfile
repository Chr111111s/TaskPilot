# =========================
# Etapa 1: Build
# =========================
FROM maven:3.9-eclipse-temurin-25 AS build

WORKDIR /app

# Copiar primero el pom para aprovechar la cache de Docker
COPY pom.xml .

# Descargar dependencias
RUN mvn -B dependency:go-offline

# Copiar codigo fuente y empaquetar (las pruebas se ejecutan en el pipeline)
COPY src ./src
RUN mvn -B clean package -DskipTests


# =========================
# Etapa 2: Runtime
# =========================
FROM eclipse-temurin:25-jre-noble

# curl se usa para el healthcheck del contenedor
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --create-home --uid 10001 appuser

WORKDIR /app

COPY --from=build --chown=appuser:appuser /app/target/*.jar app.jar

USER appuser

# Puerto de Spring Boot
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
    CMD curl -fsS http://127.0.0.1:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
