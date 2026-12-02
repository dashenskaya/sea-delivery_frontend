# Sea Routes — ЛР7

Исходники React/PWA находятся в ветке `responsive-pwa`.
Готовая демонстрационная сборка с mock-данными находится в ветке `gh-pages`:
`index.html`, `assets/`, `icons/`, `media/`, `manifest.webmanifest`, `sw.js`.

Workflow `Publish mock PWA to Pages` запускает `npm ci` и `npm run build:pages`,
обновляет ветку `gh-pages` и публикует ту же сборку в GitHub Pages.
В Settings → Pages → Source используется GitHub Actions.
Сертификаты и локальный бэкенд в bundle не входят.

Сайт: https://dashenskaya.github.io/sea-delivery_frontend/
