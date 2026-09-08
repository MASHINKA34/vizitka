export const navigation = [
  { id: 'home', label: 'Главная' },
  { id: 'projects', label: 'Проекты' },
  { id: 'services', label: 'Услуги' },
  { id: 'team', label: 'Команда' },
  { id: 'tech', label: 'Стек' },
  { id: 'contact', label: 'Контакты' },
] as const;

export type SectionId = (typeof navigation)[number]['id'];
export type SocialPlatform = 'github' | 'telegram' | 'email';

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  href: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  experience?: string;
  image: string;
  imagePosition?: string;
  description: string;
  skills: readonly string[];
  links: readonly SocialLink[];
}

export const team: readonly TeamMember[] = [
  {
    id: 'alexander',
    name: 'Александр',
    role: 'Full-stack Developer',
    experience: '2+ года опыта',
    image: `${import.meta.env.BASE_URL}alexander.jpg`,
    imagePosition: 'center bottom',
    description:
      'Разрабатываю приложения целиком: от адаптивного интерфейса на React и TypeScript до API на Node.js и Python. Работаю с базами данных, сообщениями в реальном времени, оплатой и доставкой. Создаю ботов, настольные утилиты и игровые плагины. Уделяю внимание скорости, удобству и деталям.',
    skills: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Vue.js',
      'Node.js / NestJS',
      'Python / FastAPI',
      'PostgreSQL',
      'Redis',
      'Docker',
      'Java',
    ],
    links: [
      { platform: 'github', label: '@MASHINKA34', href: 'https://github.com/MASHINKA34' },
      { platform: 'telegram', label: '@mashinka34r', href: 'https://t.me/mashinka34r' },
      { platform: 'email', label: 'mashinka34jr@gmail.com', href: 'mailto:mashinka34jr@gmail.com' },
    ],
  },
  {
    id: 'pavel',
    name: 'Павел',
    role: 'Rust / Backend Developer',
    image: `${import.meta.env.BASE_URL}pavel.jpg`,
    description:
      'Разрабатываю бэкенд на Rust и интерфейсы на React и TypeScript. Работаю с платёжными интеграциями Solana и Bitcoin, потоками рыночных данных и системным программированием. Проектирую API, схемы PostgreSQL и развёртывание в Docker. Проверяю корректность тестами, измеряю задержки и собираю метрики сервисов.',
    skills: [
      'Rust / Tokio',
      'Actix-web / Axum',
      'SeaORM / PostgreSQL',
      'React / TypeScript',
      'Python',
      'Docker',
      'Prometheus / Grafana',
      'Solana / Bitcoin',
      'wgpu / WGSL',
      'testcontainers',
    ],
    links: [
      { platform: 'github', label: '@Enuro', href: 'https://github.com/Enuro' },
      { platform: 'telegram', label: '@EnuroV', href: 'https://t.me/EnuroV' },
      { platform: 'email', label: 'alpha9a@mail.ru', href: 'mailto:alpha9a@mail.ru' },
    ],
  },
];

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  stack: readonly string[];
}

export const projects: readonly Project[] = [
  {
    id: 'wezoomag',
    title: 'WeZooMag - зоомагазин',
    category: 'E-commerce / Full-stack',
    description:
      'Каталог, корзина, избранное и личный кабинет. Оформление заказов с доставкой СДЭК и оплатой через CDEK Pay, управление товарами и остатками для нескольких организаций.',
    stack: ['React', 'TypeScript', 'Rust', 'PostgreSQL'],
  },
  {
    id: 'singularity',
    title: 'Singularity - приём криптоплатежей',
    category: 'Платёжные интеграции / Rust',
    description:
      'Приём платежей в Solana и Bitcoin без хранения приватных ключей пользователей. Отслеживание транзакций, подтверждений и реорганизаций цепочки, разделение данных клиентов и подписанные вебхуки с очередью доставки. Интеграционные тесты через testcontainers.',
    stack: ['Rust', 'Tokio', 'Actix-web', 'SeaORM', 'PostgreSQL'],
  },
  {
    id: 'mercury',
    title: 'mercury - потоки рыночных данных',
    category: 'Pet-проект / Rust',
    description:
      'Получение биржевых данных по WebSocket, построение книг заявок в памяти и передача обновлений через кольцевой буфер без блокировок. Отдельное измерение задержек вычислений и очередей, перцентили p50, p99 и p99.9, метрики Prometheus.',
    stack: ['Rust', 'WebSocket', 'HdrHistogram', 'Prometheus'],
  },
  {
    id: 'securechat',
    title: 'SecureChat - командный чат',
    category: 'Коммуникации / Full-stack',
    description:
      'Каналы и личные сообщения, обсуждения в ветках, обмен файлами и поиск. Синхронизация через Socket.IO, уведомления и отложенная отправка сообщений. Отдельные интерфейсы для команды и администраторов.',
    stack: ['React', 'TypeScript', 'Express', 'Socket.IO', 'MySQL'],
  },
  {
    id: 'ourboards',
    title: 'OURboards - доски задач',
    category: 'Командная работа / Full-stack',
    description:
      'Доски с карточками, участниками и разграничением доступа. Загрузка файлов, импорт и экспорт досок, архивирование, статистика и журнал активности в одном рабочем пространстве.',
    stack: ['React', 'Node.js', 'Express', 'SQLite'],
  },
  {
    id: 'databus',
    title: 'Databus - работа с каталогами',
    category: 'Данные / Full-stack',
    description:
      'Загрузка каталогов товаров из XLS и XLSX, обработка таблиц и хранение данных в PostgreSQL. Личный кабинет, роли пользователей и разделение данных по организациям.',
    stack: ['React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL'],
  },
  {
    id: 'alumni-club',
    title: 'Alumni Club - клуб выпускников',
    category: 'Сообщество / Full-stack',
    description:
      'Портал с профилями выпускников, поиском участников, группами и перепиской. Заявки на регистрацию, уведомления и панель администратора для управления сообществом.',
    stack: ['React', 'Node.js', 'Express', 'SQLite'],
  },
  {
    id: 'telegram-mini-app',
    title: 'Игровой Telegram Mini App',
    category: 'Telegram / Web App',
    description:
      'Игра внутри Telegram с кликером, фермами, ежедневными наградами, рейтингом и реферальной системой. Веб-интерфейс, бот и серверная логика с хранением прогресса в PostgreSQL.',
    stack: ['JavaScript', 'Python', 'FastAPI', 'aiogram', 'PostgreSQL'],
  },
  {
    id: 'quickzip',
    title: 'QuickZip - архиватор для Windows',
    category: 'Утилита / Desktop',
    description:
      'Создание ZIP-архивов с выбором файлов в дереве, перетаскиванием папок и настройкой сжатия. Параллельная обработка, отображение прогресса и отмена операции без блокировки интерфейса.',
    stack: ['Python', 'PyQt6', 'Multithreading'],
  },
  {
    id: 'hatpack',
    title: 'HatPack - плагин для Minecraft',
    category: 'Игровые инструменты / Java',
    description:
      'Плагин для Paper с объёмными головными уборами, меню выбора и сохранением настроек игрока. Встроенная раздача ресурспака, управление правами и собственные модели с текстурами.',
    stack: ['Java', 'Paper API', 'Maven', 'Aseprite'],
  },
  {
    id: 'infinitevoid',
    title: 'InfiniteVoid - 3D-движок',
    category: 'Учебный проект / Rust',
    description:
      'Игровой движок с нуля: рендеринг через wgpu, собственные шейдеры WGSL, система сущностей и компонентов, физика и игровой цикл с фиксированным шагом времени.',
    stack: ['Rust', 'wgpu', 'WGSL', 'ECS'],
  },
  {
    id: 'pocker',
    title: 'pocker - платформа мини-приложений',
    category: 'Telegram / VK / Backend',
    description:
      'Rust-бэкенд для мини-приложений в Telegram и VK. Раздельные окружения разработки и эксплуатации, локальный и удалённый запуск через Docker Compose, скрипты развёртывания.',
    stack: ['Rust', 'Docker', 'Docker Compose'],
  },
  {
    id: 'rust-monitoring',
    title: 'rust_monitoring - мониторинг системы',
    category: 'Терминальная утилита / Rust',
    description:
      'Мониторинг процессора, видеокарты и оперативной памяти в реальном времени. Терминальный интерфейс на ratatui, системные показатели через sysinfo и данные GPU через NVML.',
    stack: ['Rust', 'ratatui', 'sysinfo', 'NVML'],
  },
];

export const services = [
  {
    id: 'landing',
    title: 'Лендинг',
    price: '15 000',
    duration: '1-2 недели',
    description: 'Представить продукт, рассказать о себе или собрать первые заявки.',
    features: ['Индивидуальный дизайн', 'Адаптивная вёрстка', 'Форма обратной связи'],
  },
  {
    id: 'corporate',
    title: 'Корпоративный сайт',
    price: '100 000',
    duration: '2-3 недели',
    description: 'Сайт компании с удобным управлением контентом и нужными интеграциями.',
    features: ['Многостраничная структура', 'CMS и админ-панель', 'Блог и внешние сервисы'],
  },
  {
    id: 'fullstack',
    title: 'Магазин / CRM',
    price: '130 000',
    duration: '3-4 недели',
    description: 'Веб-приложение под ваши процессы - от интерфейса до серверной логики.',
    features: ['База данных и API', 'Платёжные интеграции', 'Автоматизация процессов'],
  },
] as const;

export const technologies = [
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'Всё, с чем взаимодействует пользователь.',
    items: [
      'React / Next.js',
      'Vue.js / Nuxt.js',
      'TypeScript',
      'Tailwind CSS / SCSS',
      'Vite / Webpack',
      'Framer Motion',
      'Redux / Zustand',
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    description: 'Логика, данные и надёжность системы.',
    items: [
      'Rust / Tokio / Actix-web / Axum',
      'Python / FastAPI',
      'Node.js / Express / NestJS',
      'PostgreSQL / MySQL',
      'MongoDB',
      'Redis',
      'SeaORM',
      'REST API / WebSocket',
    ],
  },
  {
    id: 'devops',
    title: 'DevOps & инструменты',
    description: 'От локальной разработки до запуска.',
    items: [
      'Docker / Docker Compose',
      'Git / GitHub',
      'Nginx',
      'Vercel / Netlify',
      'Linux / VPS',
      'CI/CD',
      'Prometheus / Grafana',
      'testcontainers',
      'Figma / Design Systems',
    ],
  },
] as const;
