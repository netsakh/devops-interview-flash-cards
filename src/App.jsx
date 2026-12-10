import { useMemo, useState } from "react";
import "./App.css";

const sections = [
  {
    id: "section-1", name: "Pod", cards: [
        { question: "Что такое Pod?", answer: "Pod — минимальная запускаемая единица Kubernetes. Он содержит один или несколько контейнеров, которые совместно используют сетевое пространство и могут использовать общие тома.", navTitle: "Что такое Pod?" },
        { question: "Может ли Pod содержать несколько контейнеров?", answer: "Да. Например, основной контейнер приложения и sidecar-контейнер для сбора логов.", navTitle: "Может ли Pod содержать несколько контейнеров?" },
        { question: "У каждого Pod свой IP-адрес?", answer: "Да. Каждый Pod получает собственный IP-адрес внутри кластера.", navTitle: "У каждого Pod свой IP-адрес?" },
        { question: "Что происходит, если Pod падает?", answer: "Сам по себе Pod автоматически не восстанавливается. Если он управляется Deployment, ReplicaSet или другим контроллером, контроллер создаст новый Pod.", navTitle: "Что происходит, если Pod падает?" },
        { question: "Можно ли подключиться к Pod напрямую?", answer: "Да, через его IP или командой kubectl port-forward. Но IP Pod может измениться после пересоздания.", navTitle: "Можно ли подключиться к Pod напрямую?" },
        { question: "Чем отличается Pod от Container?", answer: "Container — запущенный экземпляр приложения. Pod — Kubernetes-объект, внутри которого запускаются контейнеры.", navTitle: "Чем отличается Pod от Container?" },
        { question: "Что такое Init Container?", answer: "Это контейнер, который выполняется до запуска основных контейнеров Pod. Например, он может проверить доступность базы данных или подготовить файлы.", navTitle: "Что такое Init Container?" },
        { question: "Что такое Sidecar Container?", answer: "Дополнительный контейнер внутри Pod, который выполняет вспомогательную функцию: сбор логов, проксирование трафика или мониторинг.", navTitle: "Что такое Sidecar Container?" }
    ]
  },
  {
    id: "section-2", name: "Deployment", cards: [
        { question: "Что такое Deployment?", answer: "Deployment — объект Kubernetes, который управляет ReplicaSet и обеспечивает нужное количество реплик Pod. Также поддерживает обновление и откат версий приложения.", navTitle: "Что такое Deployment?" },
        { question: "Для чего нужен Deployment?", answer: "Для управления stateless-приложениями, например Nginx, API-сервисами и frontend-приложениями.", navTitle: "Для чего нужен Deployment?" },
        { question: "Что такое Replicas?", answer: "Количество экземпляров Pod, которые Kubernetes должен поддерживать.", navTitle: "Что такое Replicas?" },
        { question: "Что произойдёт, если указать replicas: 3?", answer: "Kubernetes создаст три Pod. Если один из них удалится или выйдет из строя, контроллер постарается создать новый.", navTitle: "Что произойдёт, если указать replicas: 3?" },
        { question: "Что такое Rolling Update?", answer: "Постепенное обновление приложения без одновременного удаления всех старых Pod. Новые Pod запускаются постепенно, а старые удаляются.", navTitle: "Что такое Rolling Update?" },
        { question: "Что такое Rollback?", answer: "Возврат Deployment к предыдущей версии приложения.\n\nКоманда:\nkubectl rollout undo deployment nginx", navTitle: "Что такое Rollback?" },
        { question: "Как посмотреть историю обновлений Deployment?", answer: "kubectl rollout history deployment nginx", navTitle: "Как посмотреть историю обновлений Deployment?" },
        { question: "Чем Deployment отличается от Pod?", answer: "Pod запускает контейнеры, а Deployment управляет жизненным циклом Pod через ReplicaSet.", navTitle: "Чем Deployment отличается от Pod?" },
        { question: "Чем Deployment отличается от ReplicaSet?", answer: "Deployment управляет обновлениями, историей версий и ReplicaSet. ReplicaSet непосредственно поддерживает необходимое количество Pod.", navTitle: "Чем Deployment отличается от ReplicaSet?" }
    ]
  },
  {
    id: "section-3", name: "ReplicaSet", cards: [
        { question: "Что такое ReplicaSet?", answer: "ReplicaSet — объект Kubernetes, который гарантирует поддержание определённого количества Pod согласно заданной конфигурации.", navTitle: "Что такое ReplicaSet?" },
        { question: "Для чего нужен ReplicaSet?", answer: "Для обеспечения необходимого количества работающих Pod.", navTitle: "Для чего нужен ReplicaSet?" },
        { question: "Может ли ReplicaSet создать новый Pod, если старый удалили?", answer: "Да. Он обнаруживает недостаточное количество Pod и создаёт новые.", navTitle: "Может ли ReplicaSet создать новый Pod, если старый удалили?" },
        { question: "Используется ли ReplicaSet отдельно?", answer: "Может использоваться отдельно, но обычно им управляет Deployment.", navTitle: "Используется ли ReplicaSet отдельно?" },
        { question: "В чём разница между ReplicaSet и ReplicationController?", answer: "ReplicaSet поддерживает более гибкие механизмы выбора Pod через Label Selector, включая matchExpressions. ReplicationController — более старый механизм.", navTitle: "В чём разница между ReplicaSet и ReplicationController?" }
    ]
  },
  {
    id: "section-4", name: "Service", cards: [
        { question: "Что такое Service?", answer: "Service — объект Kubernetes, который предоставляет стабильный сетевой адрес для доступа к группе Pod. Он распределяет трафик между подходящими Pod.", navTitle: "Что такое Service?" },
        { question: "Зачем нужен Service?", answer: "Pod могут пересоздаваться и получать новые IP-адреса. Service предоставляет постоянную точку доступа, поэтому приложениям не нужно постоянно узнавать новые IP Pod.", navTitle: "Зачем нужен Service?" },
        { question: "Какие типы Service существуют?", answer: "1. ClusterIP — доступ к Service внутри кластера.\n2. NodePort — открывает порт на каждом Node.\n3. LoadBalancer — предоставляет внешний балансировщик нагрузки, если инфраструктура это поддерживает.\n4. ExternalName — создаёт DNS-алиас для внешнего доменного имени.", navTitle: "Какие типы Service существуют?" },
        { question: "Что такое ClusterIP?", answer: "Тип Service по умолчанию. Предоставляет внутренний IP-адрес, доступный изнутри кластера.", navTitle: "Что такое ClusterIP?" },
        { question: "Что такое NodePort?", answer: "Service, который открывает определённый порт на IP-адресах узлов кластера. Через него можно обращаться к приложению извне, если сеть и firewall это позволяют.", navTitle: "Что такое NodePort?" },
        { question: "Что такое LoadBalancer?", answer: "Тип Service, который запрашивает внешний балансировщик нагрузки у поддерживаемого облачного или другого интегрированного провайдера.", navTitle: "Что такое LoadBalancer?" },
        { question: "Что такое ExternalName?", answer: "Service, который возвращает DNS CNAME для указанного внешнего домена. Он не создаёт обычный сетевой прокси к Pod.", navTitle: "Что такое ExternalName?" },
        { question: "Как Service понимает, к каким Pod направлять трафик?", answer: "Через Labels и Selectors. Service выбирает Pod, у которых Labels соответствуют его Selector.", navTitle: "Как Service понимает, к каким Pod направлять трафик?" },
        { question: "Что такое TargetPort?", answer: "Порт контейнера, на который Service направляет трафик.", navTitle: "Что такое TargetPort?" },
        { question: "Чем отличается Port от TargetPort?", answer: "Port — порт самого Service.\nTargetPort — порт приложения внутри Pod.\nNodePort — порт на узлах Kubernetes, если используется соответствующий тип Service.", navTitle: "Чем отличается Port от TargetPort?" },
        { question: "Что произойдёт, если Selector Service не соответствует Labels Pod?", answer: "Service не найдёт подходящие Pod, и у него не будет соответствующих Endpoint для маршрутизации трафика.", navTitle: "Что произойдёт, если Selector Service не соответствует Labels Pod?" },
        { question: "Чем Service отличается от Ingress?", answer: "Service обеспечивает сетевую доступность Pod, а Ingress описывает правила маршрутизации HTTP/HTTPS-трафика к Service.", navTitle: "Чем Service отличается от Ingress?" }
    ]
  },
  {
    id: "section-5", name: "Ingress", cards: [
        { question: "Что такое Ingress?", answer: "Ingress — API-объект Kubernetes, который описывает правила маршрутизации HTTP/HTTPS-трафика к внутренним Service.", navTitle: "Что такое Ingress?" },
        { question: "Зачем нужен Ingress?", answer: "Чтобы предоставлять доступ к нескольким приложениям через один внешний IP и маршрутизировать запросы по доменам или URL-путям.", navTitle: "Зачем нужен Ingress?" },
        { question: "Что такое Ingress Controller?", answer: "Это компонент, который отслеживает Ingress-объекты и реализует описанные в них правила. Например, NGINX Ingress Controller.", navTitle: "Что такое Ingress Controller?" },
        { question: "Чем Ingress отличается от Ingress Controller?", answer: "Ingress — конфигурация правил маршрутизации. Ingress Controller — работающий компонент, который применяет эти правила.", navTitle: "Чем Ingress отличается от Ingress Controller?" },
        { question: "Может ли Ingress работать без Ingress Controller?", answer: "Сам объект можно создать, но без контроллера правила маршрутизации не будут реализованы.", navTitle: "Может ли Ingress работать без Ingress Controller?" },
        { question: "Как работает Ingress?", answer: "1. Пользователь обращается к домену.\n2. DNS направляет запрос на внешний IP.\n3. Запрос попадает в Ingress Controller.\n4. Контроллер проверяет правила Ingress.\n5. Направляет запрос в соответствующий Service.\n6. Service направляет трафик в Pod.", navTitle: "Как работает Ingress?" }
    ]
  },
  {
    id: "section-6", name: "ConfigMap", cards: [
        { question: "Что такое ConfigMap?", answer: "ConfigMap — объект Kubernetes для хранения несекретных конфигурационных данных в формате ключ-значение.", navTitle: "Что такое ConfigMap?" },
        { question: "Для чего нужен ConfigMap?", answer: "Чтобы отделить конфигурацию приложения от Docker-образа. Например, хранить настройки приложения, URL сервисов и параметры окружения.", navTitle: "Для чего нужен ConfigMap?" },
        { question: "Как передать ConfigMap в Pod?", answer: "Через переменные окружения или подключение ConfigMap как Volume.", navTitle: "Как передать ConfigMap в Pod?" },
        { question: "Обновится ли ConfigMap внутри работающего Pod?", answer: "При подключении как Volume обновление обычно становится доступным с задержкой. При использовании переменных окружения уже запущенный процесс автоматически не получит новые значения.", navTitle: "Обновится ли ConfigMap внутри работающего Pod?" },
        { question: "Можно ли хранить пароли в ConfigMap?", answer: "Нет. Для чувствительных данных предназначен Secret.", navTitle: "Можно ли хранить пароли в ConfigMap?" }
    ]
  },
  {
    id: "section-7", name: "Secret", cards: [
        { question: "Что такое Secret?", answer: "Secret — объект Kubernetes для хранения чувствительных данных, например паролей, токенов и сертификатов.", navTitle: "Что такое Secret?" },
        { question: "Чем Secret отличается от ConfigMap?", answer: "ConfigMap хранит обычную конфигурацию, Secret предназначен для чувствительных данных.", navTitle: "Чем Secret отличается от ConfigMap?" },
        { question: "Зашифрован ли Secret по умолчанию?", answer: "Нет. Данные Secret по умолчанию кодируются в Base64, но это не шифрование. Для защиты необходимо настроить encryption at rest, RBAC и другие механизмы безопасности.", navTitle: "Зашифрован ли Secret по умолчанию?" },
        { question: "Как передать Secret в Pod?", answer: "Через переменные окружения или подключение в виде Volume.", navTitle: "Как передать Secret в Pod?" },
        { question: "Кто может получить доступ к Secret?", answer: "Пользователи и сервисные аккаунты, которым разрешён доступ соответствующими RBAC-правилами.", navTitle: "Кто может получить доступ к Secret?" }
    ]
  },
  {
    id: "section-8", name: "StatefulSet", cards: [
        { question: "Что такое StatefulSet?", answer: "StatefulSet — объект Kubernetes для управления stateful-приложениями, которым необходимы стабильные идентификаторы Pod и постоянное хранилище.", navTitle: "Что такое StatefulSet?" },
        { question: "Для чего нужен StatefulSet?", answer: "Для запуска баз данных, Kafka, Elasticsearch и других приложений, которым важна идентичность экземпляров и сохранение данных.", navTitle: "Для чего нужен StatefulSet?" },
        { question: "Чем StatefulSet отличается от Deployment?", answer: "Deployment обычно используется для stateless-приложений, где Pod взаимозаменяемы. StatefulSet обеспечивает стабильные имена Pod, упорядоченное управление и привязку постоянных хранилищ.", navTitle: "Чем StatefulSet отличается от Deployment?" },
        { question: "Что такое стабильное имя Pod в StatefulSet?", answer: "Каждый Pod получает постоянный порядковый идентификатор, например:\npostgres-0\npostgres-1\npostgres-2", navTitle: "Что такое стабильное имя Pod в StatefulSet?" },
        { question: "Что произойдёт, если Pod StatefulSet удалить?", answer: "StatefulSet создаст новый Pod с тем же порядковым именем и соответствующим PVC, если он настроен и доступен.", navTitle: "Что произойдёт, если Pod StatefulSet удалить?" }
    ]
  },
  {
    id: "section-9", name: "DaemonSet", cards: [
        { question: "Что такое DaemonSet?", answer: "DaemonSet гарантирует запуск определённого Pod на каждом подходящем Node кластера.", navTitle: "Что такое DaemonSet?" },
        { question: "Для чего используется DaemonSet?", answer: "Для запуска системных и инфраструктурных агентов: Fluent Bit, Prometheus Node Exporter, Datadog Agent.", navTitle: "Для чего используется DaemonSet?" },
        { question: "Чем DaemonSet отличается от Deployment?", answer: "Deployment управляет заданным количеством реплик, а DaemonSet обеспечивает запуск Pod на каждом подходящем узле.", navTitle: "Чем DaemonSet отличается от Deployment?" },
        { question: "Если добавить новый Node в кластер, что произойдёт?", answer: "DaemonSet автоматически создаст на нём Pod, если Node подходит под условия размещения.", navTitle: "Если добавить новый Node в кластер, что произойдёт?" },
        { question: "Можно ли ограничить запуск DaemonSet определёнными Node?", answer: "Да, через Node Selector, Node Affinity и другие механизмы планирования.", navTitle: "Можно ли ограничить запуск DaemonSet определёнными Node?" }
    ]
  },
  {
    id: "section-10", name: "Job", cards: [
        { question: "Что такое Job?", answer: "Job — объект Kubernetes, который запускает Pod для выполнения задачи до успешного завершения.", navTitle: "Что такое Job?" },
        { question: "Для чего используется Job?", answer: "Для миграции базы данных, резервного копирования, обработки данных и других задач, которые должны завершиться.", navTitle: "Для чего используется Job?" },
        { question: "Чем Job отличается от Deployment?", answer: "Deployment поддерживает постоянно работающие приложения, а Job выполняет задачу до завершения.", navTitle: "Чем Job отличается от Deployment?" },
        { question: "Что произойдёт, если Pod Job завершится с ошибкой?", answer: "Job может создать новый Pod для повторной попытки, в зависимости от настроек политики перезапуска и ограничений повторных запусков.", navTitle: "Что произойдёт, если Pod Job завершится с ошибкой?" }
    ]
  },
  {
    id: "section-11", name: "CronJob", cards: [
        { question: "Что такое CronJob?", answer: "CronJob запускает Job по расписанию, используя cron-формат.", navTitle: "Что такое CronJob?" },
        { question: "Для чего нужен CronJob?", answer: "Для автоматического выполнения периодических задач: бэкапов, очистки логов, отчётов и других операций.", navTitle: "Для чего нужен CronJob?" },
        { question: "Чем CronJob отличается от Job?", answer: "Job выполняет задачу, а CronJob создаёт Job по расписанию.", navTitle: "Чем CronJob отличается от Job?" }
    ]
  },
  {
    id: "section-12", name: "Namespace", cards: [
        { question: "Что такое Namespace?", answer: "Namespace — объект Kubernetes для логического разделения ресурсов внутри одного кластера.", navTitle: "Что такое Namespace?" },
        { question: "Для чего используется Namespace?", answer: "Для разделения окружений, команд и приложений. Например, dev, staging и production.", navTitle: "Для чего используется Namespace?" },
        { question: "Изолирует ли Namespace сетевой трафик?", answer: "Нет, сам по себе Namespace не обеспечивает сетевую изоляцию. Для этого используются NetworkPolicy и сетевой плагин, который их поддерживает.", navTitle: "Изолирует ли Namespace сетевой трафик?" },
        { question: "Как посмотреть все Namespace?", answer: "kubectl get namespaces", navTitle: "Как посмотреть все Namespace?" },
        { question: "Как создать Namespace?", answer: "kubectl create namespace production", navTitle: "Как создать Namespace?" },
        { question: "Как запустить Pod в определённом Namespace?", answer: "kubectl run nginx --image=nginx -n production", navTitle: "Как запустить Pod в определённом Namespace?" }
    ]
  },
  {
    id: "section-13", name: "PersistentVolume (PV)", cards: [
        { question: "Что такое PersistentVolume?", answer: "PersistentVolume — объект Kubernetes, представляющий выделенное хранилище, доступное кластеру.", navTitle: "Что такое PersistentVolume?" },
        { question: "Для чего нужен PV?", answer: "Для хранения данных, которые должны сохраняться независимо от жизненного цикла Pod.", navTitle: "Для чего нужен PV?" },
        { question: "Кто создаёт PV?", answer: "Администратор может создать его вручную либо PV может автоматически создаваться через StorageClass и динамическое выделение хранилища.", navTitle: "Кто создаёт PV?" }
    ]
  },
  {
    id: "section-14", name: "PersistentVolumeClaim (PVC)", cards: [
        { question: "Что такое PVC?", answer: "PersistentVolumeClaim — запрос на выделение хранилища с определёнными характеристиками, например размером и режимом доступа.", navTitle: "Что такое PVC?" },
        { question: "Чем PV отличается от PVC?", answer: "PV представляет само хранилище, PVC представляет запрос приложения на использование этого хранилища.", navTitle: "Чем PV отличается от PVC?" },
        { question: "Что произойдёт, если удалить Pod с подключённым PVC?", answer: "Данные обычно сохраняются в хранилище и могут быть подключены к новому Pod. Но фактическое поведение зависит от StorageClass, PV и политики удаления.", navTitle: "Что произойдёт, если удалить Pod с подключённым PVC?" },
        { question: "Что такое StorageClass?", answer: "StorageClass определяет класс хранилища и параметры его динамического выделения.", navTitle: "Что такое StorageClass?" }
    ]
  },
  {
    id: "section-15", name: "Node", cards: [
        { question: "Что такое Node?", answer: "Node — физический или виртуальный сервер, на котором запускаются Pod Kubernetes.", navTitle: "Что такое Node?" },
        { question: "Какие основные компоненты работают на Node?", answer: "Kubelet — управляет состоянием Pod на узле.\nContainer Runtime — запускает контейнеры, например containerd.\nKube-proxy — реализует сетевые правила Service в традиционных конфигурациях кластера.", navTitle: "Какие основные компоненты работают на Node?" },
        { question: "Чем Control Plane отличается от Worker Node?", answer: "Control Plane управляет кластером, а Worker Node выполняет рабочие нагрузки.", navTitle: "Чем Control Plane отличается от Worker Node?" }
    ]
  },
  {
    id: "section-16", name: "ServiceAccount", cards: [
        { question: "Что такое ServiceAccount?", answer: "ServiceAccount — объект, предоставляющий идентичность процессам и приложениям внутри Kubernetes.", navTitle: "Что такое ServiceAccount?" },
        { question: "Для чего нужен ServiceAccount?", answer: "Например, чтобы Pod мог обращаться к Kubernetes API с определёнными разрешениями.", navTitle: "Для чего нужен ServiceAccount?" },
        { question: "Чем ServiceAccount отличается от User Account?", answer: "ServiceAccount предназначен для приложений и процессов, User Account представляет пользователя-человека. В Kubernetes нет встроенного объекта User, аналогичного ServiceAccount.", navTitle: "Чем ServiceAccount отличается от User Account?" }
    ]
  },
  {
    id: "section-17", name: "RBAC", cards: [
        { question: "Что такое RBAC?", answer: "Role-Based Access Control — механизм управления доступом к ресурсам Kubernetes на основании ролей и разрешений.", navTitle: "Что такое RBAC?" },
        { question: "Какие основные объекты RBAC существуют?", answer: "Role — разрешения в конкретном Namespace.\nClusterRole — разрешения на уровне всего кластера или набор разрешений, которые можно использовать в Namespace.\nRoleBinding — привязывает Role или ClusterRole к субъекту в Namespace.\nClusterRoleBinding — привязывает ClusterRole на уровне кластера.", navTitle: "Какие основные объекты RBAC существуют?" },
        { question: "Чем Role отличается от ClusterRole?", answer: "Role ограничена определённым Namespace, ClusterRole может предоставлять доступ к кластерным ресурсам и использоваться для разрешений в нескольких Namespace.", navTitle: "Чем Role отличается от ClusterRole?" }
    ]
  },
  {
    id: "section-18", name: "Дополнительные объекты и механизмы", cards: [
        { question: "Что такое HPA?", answer: "HPA (HorizontalPodAutoscaler) автоматически изменяет количество реплик приложения на основе метрик, например загрузки CPU или памяти.", navTitle: "Что такое HPA?" },
        { question: "Что такое VPA?", answer: "VPA (VerticalPodAutoscaler) рекомендует или автоматически изменяет значения CPU и RAM requests и limits контейнеров.", navTitle: "Что такое VPA?" },
        { question: "Что такое NetworkPolicy?", answer: "NetworkPolicy — объект Kubernetes, который ограничивает сетевой трафик между Pod и внешними адресами. Для применения NetworkPolicy сетевой плагин кластера должен поддерживать этот механизм.", navTitle: "Что такое NetworkPolicy?" }
    ]
  }
];

function InlineMarkdown({ text }) {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|!?\[[^\]]+\]\([^\)]+\))/g;
  return text.split(pattern).filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    const link = part.match(/^(!?)\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      if (link[1]) return <span key={index}>[Изображение: {link[2]}] <a href={link[3]} target="_blank" rel="noreferrer">открыть</a></span>;
      return <a key={index} href={link[3]} target="_blank" rel="noreferrer">{link[2]}</a>;
    }
    return part;
  });
}

function MarkdownAnswer({ source }) {
  const blocks = useMemo(() => {
    const lines = source.replace(/\r/g, "").split("\n");
    const result = [];
    let paragraph = [];
    let list = [];
    let code = [];
    let codeLang = "";
    let table = [];
    const flushParagraph = () => { if (paragraph.length) { result.push({ type: "p", text: paragraph.join(" ") }); paragraph = []; } };
    const flushList = () => { if (list.length) { result.push({ type: list[0].type, items: list.map(x => x.text) }); list = []; } };
    const flushTable = () => { if (table.length) { result.push({ type: "table", rows: table }); table = []; } };
    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        flushParagraph(); flushList(); flushTable();
        if (codeLang !== null) { codeLang = null; code = []; }
        else { result.push({ type: "code", text: code.join("\n"), lang: "" }); code = []; codeLang = ""; }
        continue;
      }
      if (codeLang === null) { code.push(line); continue; }
      if (!line.trim()) { flushParagraph(); flushList(); flushTable(); continue; }
      if (/^\s*\|.*\|\s*$/.test(line)) {
        flushParagraph(); flushList();
        const cells = line.trim().replace(/^\||\|$/g, "").split("|").map(x => x.trim());
        if (!cells.every(x => /^:?-{3,}:?$/.test(x))) table.push(cells);
        continue;
      } else flushTable();
      if (/^\s*---+\s*$/.test(line)) { flushParagraph(); flushList(); result.push({ type: "hr" }); continue; }
      const heading = line.match(/^\s{0,3}(#{1,4})\s+(.+)$/);
      if (heading) { flushParagraph(); flushList(); result.push({ type: "heading", level: heading[1].length, text: heading[2] }); continue; }
      const bullet = line.match(/^\s*[-*+]\s+(.+)$/);
      const numbered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (bullet || numbered) {
        flushParagraph();
        const type = bullet ? "ul" : "ol";
        if (list.length && list[0].type !== type) flushList();
        list.push({ type, text: (bullet || numbered)[1] }); continue;
      }
      flushList();
      paragraph.push(line.trim());
    }
    flushParagraph(); flushList(); flushTable();
    if (codeLang === null && code.length) result.push({ type: "code", text: code.join("\n") });
    return result;
  }, [source]);

  return <div className="answer-content">{blocks.map((block, i) => {
    if (block.type === "p") return <p key={i}><InlineMarkdown text={block.text} /></p>;
    if (block.type === "heading") { const Tag = `h${Math.min(block.level + 1, 6)}`; return <Tag key={i}><InlineMarkdown text={block.text} /></Tag>; }
    if (block.type === "ul" || block.type === "ol") { const Tag = block.type; return <Tag key={i}>{block.items.map((item,j)=><li key={j}><InlineMarkdown text={item} /></li>)}</Tag>; }
    if (block.type === "code") return <pre key={i}><code>{block.text}</code></pre>;
    if (block.type === "hr") return <hr key={i} />;
    if (block.type === "table") return <div className="table-scroll" key={i}><table><tbody>{block.rows.map((row,j)=><tr key={j}>{row.map((cell,k)=> j===0 ? <th key={k}><InlineMarkdown text={cell}/></th> : <td key={k}><InlineMarkdown text={cell}/></td>)}</tr>)}</tbody></table></div>;
    return null;
  })}</div>;
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function App() {
  const [activeSectionId, setActiveSectionId] = useState("section-1");
  const [flashIndex, setFlashIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [randomMode, setRandomMode] = useState(false);
  const [randomDeck, setRandomDeck] = useState([]);
  const [randomFinished, setRandomFinished] = useState(false);

  const activeSection = sections.find(section => section.id === activeSectionId) || sections[0];

  const startRandomSession = () => {
    const allCards = sections
      
      .flatMap(section =>
        section.cards.map((card, index) => ({
          ...card,
          category: section.name,
          sourceSectionId: section.id,
          sourceIndex: index
        }))
      );
    setRandomDeck(shuffleArray(allCards).slice(0, 5));
    setRandomMode(true);
    setRandomFinished(false);
    setFlashIndex(0);
    setIsFlipped(false);
  };

  const selectQuestion = (sectionId, questionIndex) => {
    setActiveSectionId(sectionId);
    setRandomMode(false);
    setRandomFinished(false);
    setFlashIndex(questionIndex);
    setIsFlipped(false);
  };

  const cards = randomMode ? randomDeck : activeSection.cards;
  const currentCard = cards[flashIndex];

  const move = delta => {
    setIsFlipped(false);
    if (randomMode) {
      if (delta > 0 && flashIndex === randomDeck.length - 1) {
        setRandomFinished(true);
        return;
      }
      setFlashIndex(index => Math.max(0, Math.min(randomDeck.length - 1, index + delta)));
      return;
    }
    setFlashIndex(index => Math.max(0, Math.min(activeSection.cards.length - 1, index + delta)));
  };

  const questionLabel = question => question
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return <div className="app">
    <main className="content">
      <section className="flash-section">
        <div className="study-layout">
          <aside className="navigator">
            <h2>Навигатор</h2>
            <button className="section-button navigator-random-button" onClick={startRandomSession}>
              Случайные 5
            </button>
            {sections.map(section => (
              <details className="navigator-section" key={section.id} open={section.id === activeSectionId && !randomMode}>
                <summary>
                  {section.name} <span className="navigator-count">({section.cards.length})</span>
                </summary>
                <div className="navigator-questions">
                  {section.cards.map((card, index) => {
                    const selected = !randomMode && section.id === activeSectionId && index === flashIndex;
                    return <button
                      key={`${section.id}-${index}`}
                      type="button"
                      className={`navigator-question ${selected ? "active" : ""}`}
                      onClick={() => selectQuestion(section.id, index)}
                      aria-current={selected ? "page" : undefined}
                    >
                      {index + 1}. {card.navTitle || questionLabel(card.question)}
                    </button>;
                  })}
                </div>
              </details>
            ))}
          </aside>

          <div className="flash-main">
            {randomFinished ? <>
              <div className="counter">Случайная подборка · 5 из 5</div>
              <div className="flash-card">
                <div className="flash-card-inner">
                  <div className="flash-card-front">
                    <span className="card-title">ГОТОВО</span>
                    <h1>Ты ответил на все 5 карточек.</h1>
                    <p className="click-text">Подборка завершена. Шестой карточки нет.</p>
                  </div>
                </div>
              </div>
              <div className="flash-controls">
                <button onClick={startRandomSession}>Ещё 5 случайных</button>
              </div>
            </> : <>
              <div className="counter">
                {randomMode
                  ? `Случайная подборка · ${currentCard?.category || ""} · Карточка ${flashIndex + 1} из 5`
                  : `${activeSection.name} · Вопрос ${flashIndex + 1} из ${activeSection.cards.length}`}
              </div>

              {currentCard && <div
                className={`flash-card ${isFlipped ? "flipped" : ""}`}
                onClick={() => setIsFlipped(value => !value)}
                role="button"
                tabIndex={0}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setIsFlipped(value => !value);
                  }
                }}
              >
                <div className="flash-card-inner">
                  <div className="flash-card-front">
                    <span className="card-title">ВОПРОС</span>
                    <h1>{currentCard.question}</h1>
                    <p className="click-text">Нажми на карточку, чтобы увидеть ответ</p>
                  </div>
                  <div className="flash-card-back">
                    <span className="card-title">ОТВЕТ</span>
                    <MarkdownAnswer source={currentCard.answer} />
                  </div>
                </div>
              </div>}

              <div className="flash-controls">
                <button onClick={() => move(-1)} disabled={randomMode && flashIndex === 0}>← Назад</button>
                <button onClick={() => move(1)}>
                  {randomMode && flashIndex === randomDeck.length - 1 ? "Завершить →" : "Следующая →"}
                </button>
              </div>
            </>}
          </div>
        </div>
      </section>
    </main>
  </div>;
}
