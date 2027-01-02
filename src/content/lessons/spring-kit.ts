import type { JavaFile } from '../types';

/**
 * Files that the practice projects of the Spring Boot lessons have in common.
 * scripts/check-spring.mjs builds and tests every project with a real JDK and Maven.
 */

export const SPRING_BOOT = '4.2.1';
const EMBEDDED_POSTGRES = '2.2.3';
const POSTGRES_BINARIES = '18.7.0';

/** What a project can use besides Spring's web part, which is always there. */
export type SpringPart = 'validation' | 'jpa' | 'flyway' | 'security' | 'jwt' | 'restclient' | 'actuator';

const starter = (name: string, scope?: 'test') => dependency('org.springframework.boot', `spring-boot-starter-${name}`, scope);
function dependency(groupId: string, artifactId: string, scope?: string, version?: string): string {
  return `    <dependency>
      <groupId>${groupId}</groupId>
      <artifactId>${artifactId}</artifactId>${version ? `\n      <version>${version}</version>` : ''}${scope ? `\n      <scope>${scope}</scope>` : ''}
    </dependency>`;
}

const PARTS: Record<SpringPart, string[]> = {
  validation: [starter('validation')],
  jpa: [starter('data-jpa'), dependency('org.postgresql', 'postgresql', 'runtime')],
  flyway: [starter('flyway'), dependency('org.flywaydb', 'flyway-database-postgresql')],
  security: [starter('security')],
  jwt: [starter('security-oauth2-resource-server')],
  restclient: [starter('restclient')],
  actuator: [starter('actuator')],
};
const TEST_PARTS: Partial<Record<SpringPart, string[]>> = {
  jpa: [
    starter('data-jpa-test', 'test'),
    `    <dependency>
      <groupId>io.zonky.test</groupId>
      <artifactId>embedded-postgres</artifactId>
      <version>${EMBEDDED_POSTGRES}</version>
      <scope>test</scope>
      <exclusions>
        <exclusion>
          <groupId>io.zonky.test.postgres</groupId>
          <artifactId>*</artifactId>
        </exclusion>
      </exclusions>
    </dependency>`,
  ],
  security: [starter('security-test', 'test')],
  restclient: [starter('restclient-test', 'test')],
};

/** Only the PostgreSQL for this computer is downloaded. */
function postgresFor(id: string, os: string, binaries: string): string {
  return `    <profile>
      <id>${id}</id>
      <activation>
        <os>${os}</os>
      </activation>
      <dependencies>
        <dependency>
          <groupId>io.zonky.test.postgres</groupId>
          <artifactId>embedded-postgres-binaries-${binaries}</artifactId>
          <version>${POSTGRES_BINARIES}</version>
          <scope>test</scope>
        </dependency>
      </dependencies>
    </profile>`;
}

/** The plan of a practice project: like the one from start.spring.io, without its empty parts. */
export function pom(artifactId: string, parts: SpringPart[] = []): JavaFile {
  const main = [starter('webmvc'), ...parts.flatMap((p) => PARTS[p])];
  const test = [starter('webmvc-test', 'test'), ...parts.flatMap((p) => TEST_PARTS[p] ?? [])];
  const profiles = parts.includes('jpa')
    ? `
  <!-- A PostgreSQL that needs no installation, for LocalDatabase and for tests. -->
  <profiles>
${[
  postgresFor('windows', '<family>windows</family>', 'windows-amd64'),
  postgresFor('mac-apple-chip', '<family>mac</family><arch>aarch64</arch>', 'darwin-arm64v8'),
  postgresFor('mac-intel', '<family>mac</family><arch>x86_64</arch>', 'darwin-amd64'),
].join('\n')}
  </profiles>
` : '';
  return {
    name: 'pom.xml',
    source: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>${SPRING_BOOT}</version>
    <relativePath/>
  </parent>

  <groupId>com.example</groupId>
  <artifactId>${artifactId}</artifactId>
  <version>0.0.1-SNAPSHOT</version>

  <properties>
    <java.version>25</java.version>
  </properties>

  <dependencies>
${[...main, ...test].join('\n')}
  </dependencies>
${profiles}
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
`,
  };
}

/** Folder of the package com.example.<name>. */
export const mainDir = (name: string) => `src/main/java/com/example/${name}`;
export const testDir = (name: string) => `src/test/java/com/example/${name}`;

/** The class with the main method, such as LibraryApplication in com.example.library. */
export function application(name: string): JavaFile {
  const type = `${name[0]!.toUpperCase()}${name.slice(1)}Application`;
  return {
    name: `${mainDir(name)}/${type}.java`,
    source: `package com.example.${name};

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ${type} {

    public static void main(String[] args) {
        SpringApplication.run(${type}.class, args);
    }
}
`,
  };
}

/** Settings that connect to LocalDatabase. */
export const LOCAL_DATABASE_SETTINGS = `spring.datasource.url=jdbc:postgresql://localhost:5433/postgres
spring.datasource.username=postgres
spring.datasource.password=postgres`;

/** Starts a real PostgreSQL on port 5433 and keeps its data in the project's folder "data". The learner runs it next to the app. */
export function localDatabase(name: string): JavaFile {
  return {
    name: `${testDir(name)}/LocalDatabase.java`,
    source: `package com.example.${name};

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Run this class to start a PostgreSQL database for your app. Nothing needs to be installed.
 * Leave it running while you work. The data stays in the folder "data".
 */
public class LocalDatabase {

    public static void main(String[] args) throws Exception {
        File data = new File("data/postgres");
        EmbeddedPostgres postgres = EmbeddedPostgres.builder()
            .setPort(5433)
            .setDataDirectory(data)
            .setCleanDataDirectory(false)
            .start();
        // Is it really our database that answers, or the one of another project?
        try (var connection = postgres.getPostgresDatabase().getConnection();
             var statement = connection.createStatement();
             var answer = statement.executeQuery("show data_directory")) {
            answer.next();
            Path used = Path.of(answer.getString(1));
            if (!Files.isSameFile(used, data.toPath())) {
                System.out.println("Port 5433 is already in use by another database. Its data is in " + used);
                System.out.println("Stop that LocalDatabase first, then run this one again.");
                Runtime.getRuntime().halt(1); // ends at once, so that these lines are the last ones
            }
        }
        System.out.println("PostgreSQL is running on port 5433. Stop this program to stop it.");
        Thread.currentThread().join();
    }
}
`,
  };
}

/**
 * For checks: a new, empty database for every run, in a PostgreSQL that is prepared only once.
 * Use it with @ContextConfiguration(initializers = CheckDatabase.class).
 */
export function checkDatabase(name: string): JavaFile {
  return {
    name: `${testDir(name)}/CheckDatabase.java`,
    source: `package com.example.${name};

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.MapPropertySource;

public class CheckDatabase implements ApplicationContextInitializer<ConfigurableApplicationContext> {

    private static EmbeddedPostgres postgres;

    @Override
    public void initialize(ConfigurableApplicationContext context) {
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("check-database", Map.of(
            "spring.datasource.url", url(), "spring.datasource.username", "postgres", "spring.datasource.password", "postgres")));
    }

    static synchronized String url() {
        try {
            if (postgres == null) {
                postgres = start();
                try (var connection = postgres.getPostgresDatabase().getConnection(); var statement = connection.createStatement()) {
                    List<String> old = new ArrayList<>();
                    try (var names = statement.executeQuery("select datname from pg_database where datname like 'check%'")) {
                        while (names.next()) old.add(names.getString(1));
                    }
                    for (String database : old) statement.execute("drop database " + database + " with (force)");
                    statement.execute("create database check1");
                }
            }
            return postgres.getJdbcUrl("postgres", "check1");
        } catch (Exception e) {
            throw new IllegalStateException("The database for the checks could not start: " + e.getMessage(), e);
        }
    }

    private static EmbeddedPostgres start() throws IOException {
        String folder = System.getenv("CODE_ODYSSEY_POSTGRES");
        if (folder == null) return EmbeddedPostgres.start();
        Path place = Path.of(folder);
        try {
            return start(place, place.resolve("data"));
        } catch (IOException | RuntimeException e) {
            // The computer may have been switched off in the middle of a check. Make the data again.
            // The program stays: the library unpacks it only once per run.
            clear(place.resolve("data"));
        }
        try {
            return start(place, place.resolve("data"));
        } catch (IOException | RuntimeException e) {
            // Something may still be using the data. Go on with new data in a folder of its own.
        }
        try {
            return EmbeddedPostgres.start();
        } catch (IOException | RuntimeException e) {
            clear(place); // so that the next check unpacks the program again
            throw e;
        }
    }

    private static void clear(Path folder) {
        try (var all = Files.walk(folder)) {
            for (Path p : all.sorted(Comparator.reverseOrder()).toList()) {
                try {
                    Files.delete(p);
                } catch (IOException e) {
                    // a file that cannot be removed is left where it is
                }
            }
        } catch (IOException | RuntimeException e) {
            // the next step finds out whether the folder can be used
        }
    }

    private static EmbeddedPostgres start(Path folder, Path data) throws IOException {
        return EmbeddedPostgres.builder()
            .setOverrideWorkingDirectory(folder.resolve("program").toFile())
            .setDataDirectory(data.toFile())
            .setCleanDataDirectory(false)
            .start();
    }
}
`,
  };
}
