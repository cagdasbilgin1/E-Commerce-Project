FROM eclipse-temurin:17-jdk-jammy AS build
WORKDIR /source
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
RUN ./mvnw -B -ntp package

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=build /source/target/bandage-backend-0.1.0-SNAPSHOT.jar app.jar
USER 10001
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=55"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
