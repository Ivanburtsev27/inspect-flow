# Inspect Flow

## Структура проекта

```text
inspect-flow/
├── backend/
│   ├── gradle/
│   ├── gradlew
│   ├── gradlew.bat
│   ├── build.gradle
│   ├── settings.gradle
│   └── src/
├── frontend/
├── .gitignore
└── README.md
```

`backend/` — серверная часть на Java и Spring Boot.

`frontend/` — каталог для клиентской части.

## Запуск backend

Требуется JDK 21.

```sh
cd backend
./gradlew bootRun
```

В Windows используйте `gradlew.bat bootRun` из каталога `backend`.
