---
version: alpha
name: Cool Pastel — трекер привычек
description: Светлая прохладная система с белыми карточками, почти чёрным акцентом и пастельными цветами привычек. Переносит из референсов только палитру и шрифт; компоновка и функции берутся из PRD.
---

## Overview

Система описывает экран входа, один экран «Сегодня» и два диалога. Характер —
светлый, воздушный, прохладный: фон `#F3F5F6`, белые карточки без тяжёлых рамок,
почти чёрный акцент и пастельные цвета привычек. Никакой игривости: аватары,
иконки, графики, статистика, карточки с фото, нижняя навигация и кольца прогресса
из референсов не переносятся.

Принципы: одна колонка шириной 560 px, крупный заголовок с датой, карточки
привычек в мягкой тени, отметка — круглый чекбокс диаметром 40 px. Экран входа
повторяет ту же колонку: заголовок «Вход», белая карточка с вкладками «Войти» /
«Создать профиль» и полями; при регистрации полей три. Компоновка, отступы,
радиусы и размеры шрифтов не меняются; меняются цвета, шрифт и контрастные
границы элементов управления.

Реализуется через тему Mantine в `src/theme.ts`: `primaryColor` — `brand`
(почти чёрный), `defaultRadius` — 16 px, `fontFamily` — Manrope; палитры `brand`
и `danger` заданы 10 оттенками. Цвета, тени и радиусы продублированы
CSS-переменными в `src/styles/tokens.css`, шрифт подключён пакетом
`@fontsource-variable/manrope` (семейство `Manrope Variable`, кириллица,
веса 200–800). У Mantine нет радиуса `full`, поэтому пилюля кнопок —
`radius="xl"` при высоте 44 px.

## Colors

Палитра прохладная и светлая: белёсый фон, белые поверхности, почти чёрный
акцент, пастельные подложки. Пастель используется только как заливка или
подложка; границы, кольца и галочки рисуются тёмным «ink»-оттенком того же
цвета. Белая галочка на пастели не используется — она не проходит контраст.

- **Primary (#141719):** почти чёрный. Главное действие на экране: «Сохранить»,
  «+ Привычка», «Добавить первую», «Войти», «Создать профиль».
- **Secondary (#141719):** тот же почти чёрный для заголовков и названий.
- **Secondary Muted (#5F6B73):** вторичный текст: дата, стрик, подписи.
  Контраст 5.00:1 на фоне и 5.47:1 на карточке — проходит AA.
- **Neutral (#F3F5F6):** холодный светлый фон приложения.
- **Surface (#FFFFFF):** карточки, поля, диалоги.
- **Surface Success (#D9F0E3):** пастельно-мятная плашка «Всё готово на сегодня»;
  текст `#141719` даёт 15.02:1.
- **Surface Notice (#E3EDF5):** бледно-голубая плашка уведомления о переносе
  старых данных; текст `#141719` даёт 15.17:1.
- **Surface Error (#FDEBEA):** подложка ошибки; текст `#B3261E` даёт 5.68:1.
- **Control Border (#7C8991):** границы полей, вторичных кнопок и активной
  вкладки — 3.59:1 на белом и 3.29:1 на фоне. Это минимальный контраст для
  элементов управления, поэтому он темнее декоративной рамки карточек.
- **Border (#E3E8EB):** декоративная рамка карточек и пустого состояния;
  не используется как единственная граница контрола.
- **Border Strong (#C9D2D7):** разделители и второстепенные линии, только
  декор.
- **Danger (#B3261E):** удаление и ошибки; белый текст на нём даёт 6.54:1.
- **Habit-палитра:** шесть пастельных цветов с парным тёмным оттенком.

### Цвета привычек

Ключи в `localStorage` не меняются. У каждого цвета два значения: `soft`
(пастельная подложка) и `ink` (тёмный парный оттенок для границы, кольца и
галочки). `soft` на белом даёт всего 1.22–1.33:1, поэтому он никогда не служит
единственной границей или единственным признаком состояния.

| Ключ | Название | Soft | Ink | Ink на soft | Ink на белом |
|---|---|---|---|---|---|
| `coral` | персиковый | `#F8DCC7` | `#8A4B2F` | 5.13:1 | 6.71:1 |
| `amber` | жёлтый | `#F7E9A8` | `#6B5700` | 5.75:1 | 7.03:1 |
| `mint` | мятный | `#CFEBDD` | `#2E6A52` | 5.02:1 | 6.36:1 |
| `sky` | голубой | `#D2E8F4` | `#2D5E79` | 5.55:1 | 7.03:1 |
| `lavender` | лавандовый | `#E2DCF4` | `#56437B` | 6.35:1 | 8.45:1 |
| `slate` | серо-зелёный | `#DCE5D8` | `#4B5B49` | 5.62:1 | 7.26:1 |

Правило отметки: невыполненный кружок — белый с обводкой 2 px цветом `ink`;
выполненный — заливка `soft`, обводка 2 px цветом `ink`, галочка цветом `ink`.
Контраст галочки к заливке 5.02–6.35:1, обводки к белому 6.36–8.45:1. Цвет
привычки остаётся узнаваемым, но состояние читается по галочке и обводке, а не
только по цвету.

Полоска слева на карточке — 4 px цветом `soft`, декоративная: название привычки
всегда рядом. Кружок выбора цвета в диалоге создания — 32 px, заливка `soft`,
обводка 2 px `ink`; выбранный цвет отмечается тёмной точкой `ink`, поэтому выбор
различим и без опоры только на цвет.

```yaml
colors:
  primary: "#141719"
  primary-hover: "#000000"
  on-primary: "#FFFFFF"
  secondary: "#141719"
  secondary-muted: "#5F6B73"
  neutral: "#F3F5F6"
  surface: "#FFFFFF"
  surface-success: "#D9F0E3"
  surface-notice: "#E3EDF5"
  surface-error: "#FDEBEA"
  border: "#E3E8EB"
  border-strong: "#C9D2D7"
  control-border: "#7C8991"
  danger: "#B3261E"
  danger-hover: "#931C16"
  focus-ring: "#141719"
  habit-coral-soft: "#F8DCC7"
  habit-coral-ink: "#8A4B2F"
  habit-amber-soft: "#F7E9A8"
  habit-amber-ink: "#6B5700"
  habit-mint-soft: "#CFEBDD"
  habit-mint-ink: "#2E6A52"
  habit-sky-soft: "#D2E8F4"
  habit-sky-ink: "#2D5E79"
  habit-lavender-soft: "#E2DCF4"
  habit-lavender-ink: "#56437B"
  habit-slate-soft: "#DCE5D8"
  habit-slate-ink: "#4B5B49"
```

В компонентах ниже `habit-soft` и `habit-ink` означают пару выбранного цвета
привычки из таблицы: например, для `coral` это `#F8DCC7` и `#8A4B2F`.

### Контраст

Все пары, которые используются в интерфейсе. Текст — не ниже 4.5:1, элементы
управления и графика — не ниже 3:1.

| Пара | Где используется | Отношение |
|---|---|---|
| `#141719` на `#F3F5F6` | основной текст на фоне | 16.46:1 |
| `#141719` на `#FFFFFF` | текст и названия на карточке | 18.01:1 |
| `#5F6B73` на `#F3F5F6` | дата, подписи на фоне | 5.00:1 |
| `#5F6B73` на `#FFFFFF` | стрик, лучший результат, placeholder на карточке | 5.47:1 |
| `#FFFFFF` на `#141719` | текст главной кнопки | 18.01:1 |
| `#FFFFFF` на `#B3261E` | текст опасной кнопки | 6.54:1 |
| `#B3261E` на `#FFFFFF` | текст ошибки на белом | 6.54:1 |
| `#B3261E` на `#FDEBEA` | текст ошибки на подложке | 5.68:1 |
| `#141719` на `#D9F0E3` | «Всё готово» | 15.02:1 |
| `#141719` на `#E3EDF5` | уведомление о переносе | 15.17:1 |
| `#5F6B73` на `#F3F5F6` | неактивная вкладка | 5.00:1 |
| `#141719` на `#FFFFFF` | активная вкладка | 18.01:1 |
| `#7C8991` на `#FFFFFF` | граница поля | 3.59:1 |
| `#7C8991` на `#F3F5F6` | граница вторичной кнопки и активной вкладки | 3.29:1 |
| `habit-ink` на `#FFFFFF` | обводка чекбокса и swatch | 6.36–8.45:1 |
| `habit-ink` на `habit-soft` | галочка или точка в отмеченном кружке | 5.02–6.35:1 |
| `#141719` на `#F3F5F6` | кольцо фокуса | 16.46:1 |

Декоративные пары, которые не несут состояния и не являются границей контрола:
пастель на белом (1.22–1.33:1), рамка карточки `#E3E8EB` на белом (1.23:1),
плашки «Всё готово» и уведомления на фоне. Они всегда сопровождаются текстом,
тенью или отдельной обводкой, поэтому не заменяют обязательный контраст.

## Typography

Один шрифт Manrope, три веса. Manrope — геометрический гротеск с крупным
x-height, мягкими терминалами и полной кириллицей; он ближе к крупным заголовкам
референсов, чем Inter. Размеры, веса и трекинг остаются прежними, чтобы
компоновка не менялась.

- **Display:** заголовок экрана, 40 px, вес 600, трекинг −0.02em.
- **Heading:** заголовки диалогов, 22 px, вес 600.
- **Body:** ввод, кнопки, основной текст, 16 px.
- **Body Strong:** название привычки, 16 px, вес 600.
- **Body Small:** текст в диалогах и алертах, 14 px.
- **Label:** стрик, 13 px, вес 500.
- **Meta:** вспомогательные подписи, 12 px, вес 500.

```yaml
typography:
  display:
    fontFamily: Manrope
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.02em
  heading:
    fontFamily: Manrope
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.01em
  body:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.4
  body-small:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Manrope
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.35
  meta:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
```

Пакет: `@fontsource-variable/manrope` 5.3.0, подмножества `cyrillic` и
`cyrillic-ext`, вариативная ось веса 200–800, семейство `Manrope Variable`.

## Layout

Одна колонка по центру, максимальная ширина 560 px, поля 16 px по бокам
и 32 px сверху. Шкала отступов кратна 4: 4, 8, 12, 16, 24, 32. Расстояние
между карточками — 8 px, внутренний отступ карточки — 12 px, отступ
заголовка от списка — 32 px.

Сверху у обоих экранов — верхняя строка высотой 44 px. На «Сегодня» в ней
справа имя профиля и «Выйти», на экране входа она пустая: это выравнивает
заголовки «Сегодня» и «Вход» по одной вертикали. Заголовок 40 px (32 px на
ширине до 400 px) начинается сразу под верхней строкой, от заголовка до
подзаголовка или даты — 8 px. Размер, вес и трекинг заголовков одинаковые.

```yaml
spacing:
  base: 16px
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  container: 560px
```

## Elevation & Depth

Глубина — только за счёт светлого фона и белых поверхностей. Карточка лежит
на фоне `#F3F5F6`, имеет мягкую двухслойную тень (0 1px 2px rgba(20, 23, 25,
0.06) и 0 8px 24px rgba(20, 23, 25, 0.05)) и не имеет тяжёлой рамки. Диалог — та
же тень с большим размытием. Вложенной глубины нет: никаких теней внутри
карточки и никаких «парящих» элементов, кроме модальных окон.

## Shapes

Кнопки и чекбоксы — полная пилюля или круг. Карточки — 16 px, диалоги —
24 px, поля ввода — 8 px. Цветная полоска привычки слева скругляется только
с внешней стороны (0 4px 4px 0). Острых углов в интерфейсе нет.

```yaml
rounded:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  full: 9999px
```

## Components

Кнопки: высота 44 px, полная пилюля, вес 500, белый текст на почти чёрном.
Вторичная — белая с границей `#7C8991`, опасная — красная.

Карточка привычки: белая, 16 px радиус, 12 px отступ, слева пастельная полоска
цветом привычки, название полужирное, под ним стрик. Рамка карточки —
декоративная `#E3E8EB`.

Чекбокс: круг 40 px, обводка 2 px цветом `ink`. Невыполненный — белый;
выполненный — заливка `soft`, обводка `ink`, галочка `ink`. Белая галочка на
пастели не используется. Цвет никогда не единственный признак — галочка и
обводка видны всегда.

Кружок выбора цвета: 32 px, заливка `soft`, обводка 2 px `ink`; выбранный
отмечен тёмной точкой `ink`.

Поле ввода: высота 44 px, радиус 8 px, граница 1 px `#7C8991`, подпись 13 px.

Алерт: подложка `#FDEBEA`, текст `#B3261E`, радиус 8 px.

Экран входа: та же колонка, белая карточка 16 px с отступом 24 px. Сверху две
вкладки-пилюли в контейнере `#F3F5F6`: активная — белая с границей `#7C8991`
и тенью, неактивная — вторичным текстом. Под ними поля «Имя» и «Пароль» (при
регистрации ещё «Пароль ещё раз») высотой 44 px и одна главная кнопка: «Войти»
или «Создать профиль». Уведомление о переносе данных — бледно-голубая плашка
`#E3EDF5`, радиус 8 px, текст 14 px.

Строка профиля в верхней строке: имя 13 px цветом `#5F6B73` справа, рядом
кнопка «Выйти» — прозрачная, высота 44 px, без рамки и фона.

Плашка «Всё готово на сегодня»: фон `#D9F0E3`, текст `#141719`, радиус 16 px.

```yaml
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: 12px
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    borderColor: "{colors.control-border}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: 12px
    height: 44px
  button-secondary-hover:
    backgroundColor: "{colors.neutral}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: 12px
    height: 44px
  button-danger-hover:
    backgroundColor: "{colors.danger-hover}"
  habit-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    borderColor: "{colors.border}"
    rounded: "{rounded.md}"
    padding: 12px
  habit-check:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.habit-ink}"
    checkedBackgroundColor: "{colors.habit-soft}"
    iconColor: "{colors.habit-ink}"
    rounded: "{rounded.full}"
    size: 40px
  habit-swatch:
    backgroundColor: "{colors.habit-soft}"
    borderColor: "{colors.habit-ink}"
    rounded: "{rounded.full}"
    size: 32px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    borderColor: "{colors.control-border}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 12px
    height: 44px
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.lg}"
    padding: 24px
  alert-error:
    backgroundColor: "{colors.surface-error}"
    textColor: "{colors.danger}"
    typography: "{typography.body-small}"
    rounded: "{rounded.sm}"
    padding: 12px
  auth-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    borderColor: "{colors.border}"
    rounded: "{rounded.md}"
    padding: 24px
  auth-tabs:
    backgroundColor: "{colors.neutral}"
    rounded: "{rounded.full}"
    padding: 4px
  auth-tab:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary-muted}"
    typography: "{typography.body-small}"
    rounded: "{rounded.full}"
    height: 44px
  auth-tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    borderColor: "{colors.control-border}"
  auth-notice:
    backgroundColor: "{colors.surface-notice}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-small}"
    rounded: "{rounded.sm}"
    padding: 12px
  success-note:
    backgroundColor: "{colors.surface-success}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: 12px 16px
  account-name:
    textColor: "{colors.secondary-muted}"
    typography: "{typography.label}"
```

## Do's and Don'ts

- Do использовать `primary` только для одного действия на экране: на «Сегодня»
  это «+ Привычка», на экране входа — кнопка под полями («Войти» или «Создать
  профиль»).
- Do держать фон `#F3F5F6`, белые карточки и почти чёрный текст.
- Do использовать пастель только как заливку или подложку.
- Do рисовать границы, кольца и галочки тёмным `ink`-оттенком.
- Do проверять контраст: текст ≥ 4.5:1, границы и графика ≥ 3:1.
- Do оставлять активную вкладку белой с границей `#7C8991`, а не окрашивать её
  в `primary`.
- Do оставлять минимум 44 px по высоте у кнопок, полей и вкладок.
- Don't использовать белую галочку на пастельной заливке.
- Don't использовать пастель как текст, границу контрола или единственный
  признак состояния.
- Don't использовать `#E3E8EB` для границ полей и кнопок — только для
  декоративных рамок.
- Don't переносить аватар, приветствие, иконки, графики, статистику, карточки
  с фото, нижнюю навигацию, кольца прогресса и полосу дней недели.
- Don't менять компоновку, отступы, радиусы, размеры шрифтов, тексты и данные.
- Don't смешивать острые и скруглённые углы в одном экране.
- Don't делать тени темнее указанных и не добавлять вторую тень карточке.
- Don't опускать текст ниже 12 px.
