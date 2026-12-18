# 💱 Currency Converter

Одностраничный сайт для конвертации валют по актуальным курсам.
Приложение показывает результат конвертации, курс обмена, график за 7 дней
и автоматически пересчитывает введённую сумму в других популярных валютах.

## 🔗 Полезные ссылки

- 🌐 **Ссылка на сам сайт:** [https://baktykul.github.io/Currency-Converter/](https://baktykul.github.io/Currency-Converter/)
- 💻 **GitHub Repository:** [https://github.com/your-username/currency-converter](https://github.com/your-username/currency-converter)
- 🎨 **Макет в Figma:** [https://www.figma.com/design/NDOcvAlLtS98VtQ4eVyWBR/Untitled?node-id=1-345&t=rfvBUcikY4Xm1w8r-0](https://www.figma.com/design/NDOcvAlLtS98VtQ4eVyWBR/Untitled?node-id=1-345&t=rfvBUcikY4Xm1w8r-0)
- 📊 **Презентация:** [https://docs.google.com/presentation/d/1wwP0U6wK7cAKyqOhnUbDMWXXDjCacqFl/edit?usp=sharing&ouid=106434467013095606439&rtpof=true&sd=true](https://docs.google.com/presentation/d/1wwP0U6wK7cAKyqOhnUbDMWXXDjCacqFl/edit?usp=sharing&ouid=106434467013095606439&rtpof=true&sd=true)

## ✨ Основные функции

- **Конвертация валют:** 160+ валют по курсам в реальном времени.
- **Флаги и названия:** у каждой валюты флаг и русское название.
- **Популярные валюты:** быстрый выбор USD, EUR, GBP, JPY, CNY, RUB, KZT и TRY.
- **Смена направления:** кнопка ⇄ меняет валюты местами.
- **График курса:** динамика за последние 7 дней.
- **Сумма в других валютах:** карточки с пересчётом в USD, EUR, GBP, JPY, CNY и KZT.
- **Копирование:** результат можно скопировать одной кнопкой.
- **Меню-бургер:** три кнопки (Сумма, Курсы, Сумма в других валютах) плавно прокручивают одностраничный сайт к нужному блоку; на телефоне они превращаются в бургер ☰.
- **Обработка ошибок:** понятное сообщение, если сеть или API недоступны.
- **Адаптивность:** поддержка компьютеров и мобильных устройств.

## 📁 Структура проекта

Все три файла находятся в одной папке:

- `index.html` — структура сайта и HTML-разметка.
- `style.css` — дизайн, цветовая палитра и адаптивная стилизация.
- `script.js` — логика сайта, запросы к API и работа функций.

## 🚀 Как запустить

1. Скачайте файлы проекта (`index.html`, `style.css`, `script.js`).
2. Поместите их в одну папку.
3. Откройте папку в Visual Studio Code.
4. Запустите `index.html` через Live Server или локальный сервер:
   `python3 -m http.server 8000`, затем откройте `http://localhost:8000`.
5. Сайт готов к работе!

## 🛠 Стек технологий

- HTML5
- CSS3 (Flexbox, Grid, Media Queries, градиенты)
- Vanilla JavaScript (ES6+)
- ExchangeRate-API (open.er-api.com)
- Frankfurter API
- Fetch API (async/await)
- Intl API (названия валют и форматирование чисел)
- SVG (график без библиотек)

## 🌐 API

Для получения курсов используются бесплатные API, ключ не нужен.

- **ExchangeRate-API** — актуальные курсы валют.
  `GET https://open.er-api.com/v6/latest/{BASE}`
  Документация: https://www.exchangerate-api.com/docs/free
- **Frankfurter API** — история курсов для графика.
  `GET https://api.frankfurter.dev/v1/{start}..{end}?base=USD&symbols=EUR`
  Документация: https://frankfurter.dev

Если история для выбранной пары недоступна, график скрывается, а конвертер продолжает работать.

---

**💱 Currency Converter — Your Daily Exchange Guide.**
