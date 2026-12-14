# Stage 1: Build Spring Boot application
FROM eclipse-temurin:21-jdk AS builder

WORKDIR /app

COPY . .

RUN chmod +x gradlew

RUN --mount=type=cache,target=/root/.gradle \
    ./gradlew bootJar --no-daemon

RUN cp $(find build/libs -name '*.jar' ! -name '*-plain.jar' | head -n 1) /app/application.jar


# Stage 2: Runtime environment
FROM mcr.microsoft.com/playwright/java:v1.65.2-noble

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    openjdk-21-jre-headless \
    fonts-dejavu-core \
    fonts-liberation && \
    rm -rf /var/lib/apt/lists/*

RUN ln -s /usr/lib/jvm/java-21-openjdk-$(dpkg --print-architecture) /opt/java21

COPY --from=builder /app/application.jar /app/application.jar

ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV JAVA_HOME=/opt/java21
ENV PATH="${JAVA_HOME}/bin:${PATH}"

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/application.jar"]