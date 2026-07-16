# Multi-Stage-Build fuer den Calvin Booking Service (Spring Boot 4, Java 21).
#
# Stage 1 baut das Fat-JAR mit dem Maven-Wrapper und zerlegt es in die von
# Spring Boot vorgesehenen Layer (dependencies, spring-boot-loader, ...), damit
# das finale Image die Docker-Layer optimal cacht.
FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace

# Erst nur die Build-Metadaten kopieren, damit der Dependency-Download gecacht
# wird, solange sich pom.xml/Wrapper nicht aendern.
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x ./mvnw && ./mvnw -B -q dependency:go-offline

# Jetzt den Quellcode kopieren und das JAR bauen (Tests laufen bereits in der CI).
COPY src/ src/
RUN ./mvnw -B -q -DskipTests package

# Layered JAR fuer bessere Layer-Cache-Ausnutzung entpacken (Spring Boot 4:
# jarmode=tools statt des alten layertools).
RUN java -Djarmode=tools -jar target/*.jar extract --layers --launcher --destination target/extracted

# Stage 2: schlankes Laufzeit-Image nur mit JRE.
FROM eclipse-temurin:21-jre AS runtime
WORKDIR /app

# Nicht als root laufen. /app muss dem Nutzer gehoeren, weil die dateibasierte
# H2-DB (ADR-002) ihr ./data-Verzeichnis relativ zum Arbeitsverzeichnis anlegt.
RUN useradd --system --uid 1001 --create-home calvin \
	&& mkdir -p /app/data \
	&& chown -R calvin:calvin /app
USER calvin

COPY --from=build --chown=calvin:calvin /workspace/target/extracted/dependencies/ ./
COPY --from=build --chown=calvin:calvin /workspace/target/extracted/spring-boot-loader/ ./
COPY --from=build --chown=calvin:calvin /workspace/target/extracted/snapshot-dependencies/ ./
COPY --from=build --chown=calvin:calvin /workspace/target/extracted/application/ ./

EXPOSE 8080
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
