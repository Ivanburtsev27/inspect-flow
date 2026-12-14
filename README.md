Для запуска необходимо установить Git и Docker Desktop:
https://www.docker.com/products/docker-desktop/

После установки и запуска Docker Desktop необходимо выполнить в терминале следующие команды:

1. Скачать проект:

git clone https://github.com/Ivanburtsev27/inspect-flow.git

2. Перейти в папку проекта:

cd inspect-flow

3. Создать файл конфигурации:

cp .env.example .env

Если используется Windows PowerShell:

Copy-Item .env.example .env

4. Собрать и запустить приложение:

docker compose up --build -d

При первом запуске будут скачиваться необходимые зависимости и Docker-образы, поэтому сборка может занять некоторое время.

5. Открыть приложение в браузере:

http://localhost:3000

Для остановки приложения:

docker compose down
