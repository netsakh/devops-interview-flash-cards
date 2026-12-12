import { useMemo, useState } from "react";
import "./App.css";

const sections = [
  {
    id: "section-2", name: "Deployment", cards: [
        { question: "Что такое Deployment?", answer: "Deployment — объект, который следит за количеством Pod приложения и управляет их обновлением. Если Pod удалится, Deployment через ReplicaSet обеспечит создание замены. Deployment нужен, чтобы запускать и обновлять обычные приложения: сайты, API и другие сервисы, которым не требуется отдельная постоянная идентичность каждого Pod.", navTitle: "Что такое Deployment?" },
        { question: "Что такое Replicas?", answer: "Replicas — это сколько одинаковых Pod должно работать одновременно. Например, replicas: 3 означает, что Kubernetes должен поддерживать три Pod.", navTitle: "Что такое Replicas?" },
        { question: "Что такое Rolling Update?", answer: "Rolling Update — это обновление приложения частями. Kubernetes запускает новые Pod с новой версией и постепенно убирает Pod со старой версией.", navTitle: "Что такое Rolling Update?" },
        { question: "Что такое Rollback?", answer: "Rollback — это возврат Deployment к предыдущей версии приложения, если после обновления возникли проблемы.", navTitle: "Что такое Rollback?" },
        { question: "Как посмотреть историю обновлений Deployment?", answer: "Команда: kubectl rollout history deployment nginx", navTitle: "Как посмотреть историю обновлений Deployment?" },
        { question: "Чем Deployment отличается от Pod?", answer: "Pod запускает контейнеры. Deployment следит за Pod: задаёт их количество, заменяет пропавшие и управляет обновлением приложения.", navTitle: "Чем Deployment отличается от Pod?" },
        { question: "Чем Deployment отличается от ReplicaSet?", answer: "Deployment управляет обновлениями и создаёт ReplicaSet. ReplicaSet отвечает за то, чтобы нужное количество Pod существовало.", navTitle: "Чем Deployment отличается от ReplicaSet?" }
    ]
  },
  {
    id: "section-3", name: "ReplicaSet", cards: [
        { question: "Что такое ReplicaSet?", answer: "ReplicaSet следит, чтобы работало заданное количество Pod. Если Pod удалили, ReplicaSet создаёт другой.", navTitle: "Что такое ReplicaSet?" },
        { question: "Используется ли ReplicaSet отдельно?", answer: "Технически можно, но обычно ReplicaSet создаёт и обслуживает Deployment. Вручную им управляют редко.", navTitle: "Используется ли ReplicaSet отдельно?" },
        { question: "В чём разница между ReplicaSet и ReplicationController?", answer: "Оба объекта следят за количеством Pod. ReplicaSet новее и умеет выбирать Pod по более гибким правилам меток. ReplicationController — старый вариант.", navTitle: "В чём разница между ReplicaSet и ReplicationController?" }
    ]
  },
  {
    id: "section-4", name: "Service", cards: [
        { question: "Что такое Service?", answer: "Service — это постоянный сетевой адрес, через который другие приложения обращаются к группе Pod. Он направляет запросы на подходящие Pod. Pod могут удаляться и создаваться заново, поэтому их IP меняется. Service даёт приложению один постоянный адрес, который не нужно менять после пересоздания Pod.", navTitle: "Что такое Service?" },
        { question: "Какие типы Service существуют?", answer: "Есть четыре основных типа:\n1. ClusterIP — доступ только внутри кластера.\n2. NodePort — доступ через порт на узлах кластера.\n3. LoadBalancer — внешний балансировщик, если его поддерживает инфраструктура.\n4. ExternalName — DNS-имя, которое указывает на внешний домен.", navTitle: "Какие типы Service существуют?" },
        { question: "Что такое ClusterIP?", answer: "ClusterIP — стандартный тип Service. Он даёт внутренний IP, по которому приложения внутри Kubernetes могут обращаться к сервису.", navTitle: "Что такое ClusterIP?" },
        { question: "Что такое NodePort?", answer: "NodePort открывает один и тот же порт на узлах кластера. Через IP узла и этот порт можно попасть к приложению, если сеть и правила доступа это разрешают.", navTitle: "Что такое NodePort?" },
        { question: "Что такое LoadBalancer?", answer: "LoadBalancer просит инфраструктуру создать внешний балансировщик. Пользователи обращаются к его адресу, а он передаёт запросы в Service.", navTitle: "Что такое LoadBalancer?" },
        { question: "Что такое ExternalName?", answer: "ExternalName связывает имя Service внутри Kubernetes с внешним доменным именем. Например, приложение может обращаться к имени Service, а DNS перенаправит его на внешний адрес.", navTitle: "Что такое ExternalName?" },
        { question: "Как Service понимает, к каким Pod направлять трафик?", answer: "Service смотрит на метки Pod. В его настройках указано, какие метки искать. Pod с подходящими метками становятся получателями запросов.", navTitle: "Как Service понимает, к каким Pod направлять трафик?" },
        { question: "Что такое TargetPort?", answer: "TargetPort — это порт, на котором приложение принимает запрос внутри Pod. Service отправляет запросы с собственного порта на этот порт.", navTitle: "Что такое TargetPort?" },
        { question: "Чем отличается Port от TargetPort?", answer: "Port — порт, по которому обращаются к Service. TargetPort — порт приложения внутри Pod. NodePort — порт на узле кластера, если Service имеет тип NodePort или LoadBalancer.", navTitle: "Чем отличается Port от TargetPort?" },
        { question: "Что произойдёт, если Selector Service не соответствует Labels Pod?", answer: "Service не найдёт подходящие Pod. В результате у него не будет адресов Pod, на которые можно отправлять запросы.", navTitle: "Что произойдёт, если Selector Service не соответствует Labels Pod?" },
        { question: "Чем Service отличается от Ingress?", answer: "Service даёт постоянный адрес для доступа к Pod. Ingress задаёт правила, по которым HTTP/HTTPS-запросы направляются к нужным Service, например по домену или пути URL.", navTitle: "Чем Service отличается от Ingress?" }
    ]
  },
  {
    id: "section-5", name: "Ingress", cards: [
        { question: "Что такое Ingress?", answer: "Ingress — объект с правилами, куда направлять входящие HTTP- и HTTPS-запросы. Например, запросы на site.com направлять в Service сайта, а на site.com/api — в Service API. Ingress нужен, чтобы направлять внешний веб-трафик к разным приложениям через общую точку входа, используя домены и пути URL.", navTitle: "Что такое Ingress?" },
        { question: "Что такое Ingress Controller?", answer: "Ingress Controller — это запущенная программа, которая читает правила Ingress и действительно направляет по ним запросы. Пример — NGINX Ingress Controller.", navTitle: "Что такое Ingress Controller?" },
        { question: "Чем Ingress отличается от Ingress Controller?", answer: "Ingress хранит правила: куда направлять запросы. Ingress Controller читает эти правила и выполняет маршрутизацию.", navTitle: "Чем Ingress отличается от Ingress Controller?" },
        { question: "Может ли Ingress работать без Ingress Controller?", answer: "Сам объект создать можно, но работать маршрутизация не будет. Нужен Ingress Controller, который прочитает правила и начнёт их выполнять.", navTitle: "Может ли Ingress работать без Ingress Controller?" },
        { question: "Как работает Ingress?", answer: "1. Пользователь открывает домен.\n2. DNS указывает на адрес, ведущий к Ingress Controller.\n3. Controller получает запрос и смотрит его домен и путь.\n4. Находит подходящее правило Ingress.\n5. Передаёт запрос нужному Service.\n6. Service направляет запрос в подходящий Pod.", navTitle: "Как работает Ingress?" }
    ]
  },
  {
    id: "section-6", name: "ConfigMap", cards: [
        { question: "Что такое ConfigMap и для чего он нужен?", answer: "ConfigMap — это объект, в котором хранят обычные настройки приложения: например, адрес базы данных, имя окружения или параметры работы. ConfigMap позволяет менять настройки отдельно от самого приложения. Не нужно пересобирать контейнер только потому, что изменился адрес сервера или другой параметр.", navTitle: "Что такое ConfigMap и для чего он нужен?" },
        { question: "Как передать ConfigMap в Pod?", answer: "Настройки ConfigMap можно передать контейнеру как переменные окружения или подключить как файлы через Volume.", navTitle: "Как передать ConfigMap в Pod?" },
        { question: "Обновится ли ConfigMap внутри работающего Pod?", answer: "Если ConfigMap подключён как файл через Volume, новые значения обычно появляются в Pod с небольшой задержкой. Если настройки переданы как переменные окружения, уже запущенный процесс сам их не увидит. Приложение обычно нужно перезапустить.", navTitle: "Обновится ли ConfigMap внутри работающего Pod?" },
        { question: "Можно ли хранить пароли в ConfigMap?", answer: "Не стоит. ConfigMap предназначен для обычных настроек. Пароли и токены хранят в Secret.", navTitle: "Можно ли хранить пароли в ConfigMap?" }
    ]
  },
  {
    id: "section-7", name: "Secret", cards: [
        { question: "Что такое Secret?", answer: "Secret — объект для хранения паролей, токенов, ключей и других данных, которые не следует показывать всем.", navTitle: "Что такое Secret?" },
        { question: "Чем Secret отличается от ConfigMap?", answer: "ConfigMap хранит обычные настройки, например имя сервера. Secret предназначен для секретных данных, например пароля к базе данных.", navTitle: "Чем Secret отличается от ConfigMap?" },
        { question: "Зашифрован ли Secret по умолчанию?", answer: "Нет. По умолчанию Kubernetes хранит значение Secret в Base64. Это способ кодирования, а не защита пароля. Для защиты нужно отдельно настроить шифрование данных в etcd и права доступа.", navTitle: "Зашифрован ли Secret по умолчанию?" },
        { question: "Как передать Secret в Pod?", answer: "Secret можно передать контейнеру как переменные окружения или подключить как файлы через Volume.", navTitle: "Как передать Secret в Pod?" },
        { question: "Кто может получить доступ к Secret?", answer: "Доступ получают только те пользователи и приложения, которым он разрешён настройками прав Kubernetes, например RBAC. Если права настроены неправильно, Secret могут прочитать лишние пользователи.", navTitle: "Кто может получить доступ к Secret?" }
    ]
  },
  {
    id: "section-8", name: "StatefulSet", cards: [
        { question: "Что такое StatefulSet и для чего он нужен?", answer: "StatefulSet — объект для приложений, которым важно сохранять постоянное имя каждого Pod и, часто, отдельное хранилище. Например, для узлов базы данных. StatefulSet используют, когда экземпляры приложения нельзя считать полностью одинаковыми. Например, каждому узлу базы данных может быть нужно своё имя и свой диск с данными.", navTitle: "Что такое StatefulSet и для чего он нужен?" },
        { question: "Чем StatefulSet отличается от Deployment?", answer: "Deployment создаёт взаимозаменяемые Pod: любой из них может обслуживать запросы. StatefulSet даёт Pod постоянные имена и помогает сохранять привязку каждого Pod к своему хранилищу.", navTitle: "Чем StatefulSet отличается от Deployment?" },
        { question: "Что такое стабильное имя Pod в StatefulSet?", answer: "Pod StatefulSet получают имена с постоянными номерами: например, postgres-0, postgres-1 и postgres-2. Если postgres-1 пересоздадут, имя останется postgres-1.", navTitle: "Что такое стабильное имя Pod в StatefulSet?" },
        { question: "Что произойдёт, если Pod StatefulSet удалить?", answer: "StatefulSet создаст Pod заново с тем же именем. Если к нему был привязан PVC, новый Pod сможет снова использовать это хранилище.", navTitle: "Что произойдёт, если Pod StatefulSet удалить?" }
    ]
  },
  {
    id: "section-9", name: "DaemonSet", cards: [
        { question: "Что такое DaemonSet и для чего он нужен?", answer: "DaemonSet следит, чтобы на каждом подходящем узле кластера работал свой экземпляр Pod. DaemonSet используют для программ, которые нужны на каждом сервере Kubernetes. Например, агент сбора логов или агент мониторинга.", navTitle: "Что такое DaemonSet и для чего он нужен?" },
        { question: "Чем DaemonSet отличается от Deployment?", answer: "Deployment запускает заданное число Pod, например пять. DaemonSet запускает по одному подходящему Pod на каждом выбранном узле.", navTitle: "Чем DaemonSet отличается от Deployment?" },
        { question: "Если добавить новый Node в кластер, что произойдёт?", answer: "DaemonSet заметит новый подходящий Node и запустит на нём свой Pod автоматически.", navTitle: "Если добавить новый Node в кластер, что произойдёт?" },
        { question: "Можно ли ограничить запуск DaemonSet определёнными Node?", answer: "Да. Можно указать метки узлов или правила размещения, чтобы Pod DaemonSet запускались только на нужных Node.", navTitle: "Можно ли ограничить запуск DaemonSet определёнными Node?" }
    ]
  },
  {
    id: "section-10", name: "Job", cards: [
        { question: "Что такое Job и для чего он нужен?", answer: "Job запускает Pod для выполнения конкретной задачи и следит, чтобы задача завершилась успешно. Job подходит для задач, которые нужно выполнить и закончить: например, разово обработать данные или выполнить миграцию базы данных.", navTitle: "Что такое Job и для чего он нужен?" },
        { question: "Чем Job отличается от Deployment?", answer: "Deployment нужен для постоянно работающего приложения. Job запускает задачу, ждёт её завершения и не должен держать её работающей бесконечно.", navTitle: "Чем Job отличается от Deployment?" },
        { question: "Что произойдёт, если Pod Job завершится с ошибкой?", answer: "Если задача завершится с ошибкой, Job может попробовать запустить её снова. Число попыток и поведение зависят от настроек Job.", navTitle: "Что произойдёт, если Pod Job завершится с ошибкой?" }
    ]
  },
  {
    id: "section-11", name: "CronJob", cards: [
        { question: "Что такое CronJob и для чего он нужен?", answer: "CronJob — объект, который запускает Job по расписанию. Например, каждый день ночью. CronJob используют для повторяющихся задач: ежедневного резервного копирования, очистки старых данных или формирования отчётов.", navTitle: "Что такое CronJob и для чего он нужен?" },
        { question: "Чем CronJob отличается от Job?", answer: "Job запускает задачу один раз. CronJob запускает новые Job по заданному расписанию.", navTitle: "Чем CronJob отличается от Job?" }
    ]
  },
  {
    id: "section-12", name: "Namespace", cards: [
        { question: "Что такое Namespace и для чего он нужен?", answer: "Namespace — это способ разделить ресурсы одного Kubernetes-кластера на отдельные группы. Namespace используют, чтобы разделить приложения и окружения. Например, отдельно держать dev, staging и production в одном кластере.", navTitle: "Что такое Namespace и для чего он нужен?" },
        { question: "Изолирует ли Namespace сетевой трафик?", answer: "Нет. Namespace сам по себе не запрещает Pod общаться друг с другом. Для ограничения сетевых соединений используют NetworkPolicy, если сетевой плагин кластера её поддерживает.", navTitle: "Изолирует ли Namespace сетевой трафик?" },
        { question: "Как посмотреть все Namespace?", answer: "Команда: kubectl get namespaces", navTitle: "Как посмотреть все Namespace?" },
        { question: "Как создать Namespace?", answer: "Команда: kubectl create namespace production", navTitle: "Как создать Namespace?" },
        { question: "Как запустить Pod в определённом Namespace?", answer: "Команда: kubectl run nginx --image=nginx -n production", navTitle: "Как запустить Pod в определённом Namespace?" }
    ]
  },
  {
    id: "section-13", name: "PersistentVolume (PV)", cards: [
        { question: "Что такое PersistentVolume и для чего он нужен?", answer: "PersistentVolume (PV) — это доступное Kubernetes хранилище, например диск или сетевой том. PV нужен, чтобы данные приложения не исчезали вместе с Pod. Например, база данных хранит файлы на PV, а Pod можно пересоздать отдельно.", navTitle: "Что такое PersistentVolume и для чего он нужен?" },
        { question: "Кто создаёт PV?", answer: "PV может заранее создать администратор. Также Kubernetes может создать его автоматически, если настроен StorageClass и поддерживается динамическое выделение дисков.", navTitle: "Кто создаёт PV?" }
    ]
  },
  {
    id: "section-14", name: "PersistentVolumeClaim (PVC)", cards: [
        { question: "Что такое PVC?", answer: "PersistentVolumeClaim (PVC) — это запрос приложения на хранилище. В нём указывают, сколько места нужно и какой тип доступа требуется.", navTitle: "Что такое PVC?" },
        { question: "Чем PV отличается от PVC?", answer: "PV — само хранилище. PVC — заявка на его использование. Pod подключает хранилище через PVC.", navTitle: "Чем PV отличается от PVC?" },
        { question: "Что произойдёт, если удалить Pod с подключённым PVC?", answer: "Обычно данные остаются на диске, потому что удаление Pod не означает удаление PVC или PV. Но сохранность зависит от настроек хранилища и политики удаления.", navTitle: "Что произойдёт, если удалить Pod с подключённым PVC?" },
        { question: "Что такое StorageClass?", answer: "StorageClass описывает, какой тип хранилища нужно создать и с какими настройками. Например, он может указывать, какой тип диска использовать.", navTitle: "Что такое StorageClass?" }
    ]
  },
  {
    id: "section-15", name: "Node", cards: [
        { question: "Что такое Node?", answer: "Node — это физический сервер или виртуальная машина, на которой Kubernetes запускает Pod.", navTitle: "Что такое Node?" },
        { question: "Какие основные компоненты работают на Node?", answer: "Kubelet следит за Pod на этом сервере. Container Runtime, например containerd, запускает контейнеры. Kube-proxy настраивает работу Service в тех кластерах, где используется этот компонент.", navTitle: "Какие основные компоненты работают на Node?" },
        { question: "Чем Control Plane отличается от Worker Node?", answer: "Control Plane управляет кластером: принимает команды и решает, где запускать приложения. Worker Node — сервер, на котором непосредственно работают Pod.", navTitle: "Чем Control Plane отличается от Worker Node?" }
    ]
  },
  {
    id: "section-16", name: "ServiceAccount", cards: [
        { question: "Что такое ServiceAccount и для чего он нужен?", answer: "ServiceAccount — это учётная запись, которую использует приложение внутри Pod, когда ему нужно обратиться к Kubernetes API. Например, приложение внутри Pod может получить список других Pod через Kubernetes API. ServiceAccount вместе с правами определяет, разрешено ли ему это делать.", navTitle: "Что такое ServiceAccount и для чего он нужен?" },
        { question: "Чем ServiceAccount отличается от User Account?", answer: "ServiceAccount предназначен для приложений. Пользовательская учётная запись предназначена для человека. В Kubernetes ServiceAccount является встроенным объектом, а обычные пользователи управляются иначе.", navTitle: "Чем ServiceAccount отличается от User Account?" }
    ]
  },
  {
    id: "section-17", name: "RBAC", cards: [
        { question: "Что такое RBAC?", answer: "RBAC — это система прав доступа Kubernetes. Она определяет, кто и какие действия может выполнять: например, кто может смотреть Pod, а кто может удалять Deployment.", navTitle: "Что такое RBAC?" },
        { question: "Какие основные объекты RBAC существуют?", answer: "Role задаёт права внутри одного Namespace. ClusterRole задаёт права на уровне кластера или набор прав, который можно использовать в Namespace. RoleBinding связывает права с пользователем или ServiceAccount в Namespace. ClusterRoleBinding выдаёт права на уровне всего кластера.", navTitle: "Какие основные объекты RBAC существуют?" },
        { question: "Чем Role отличается от ClusterRole?", answer: "Role действует только внутри одного Namespace. ClusterRole может давать права на ресурсы всего кластера, например Node, или использоваться для выдачи прав в разных Namespace.", navTitle: "Чем Role отличается от ClusterRole?" }
    ]
  },
  {
    id: "section-18", name: "Дополнительные объекты и механизмы", cards: [
        { question: "Что такое HPA?", answer: "HPA автоматически увеличивает или уменьшает количество Pod в приложении. Например, если CPU долго загружен выше заданного уровня, HPA может добавить Pod. Для работы нужны доступные метрики.", navTitle: "Что такое HPA?" },
        { question: "Что такое VPA?", answer: "VPA подбирает приложению подходящие значения CPU и памяти. В зависимости от режима он может только рекомендовать значения или менять requests и limits контейнеров.", navTitle: "Что такое VPA?" },
        { question: "Что такое NetworkPolicy?", answer: "NetworkPolicy задаёт правила, какие сетевые соединения разрешены для Pod, а какие запрещены. Например, можно разрешить приложению обращаться к базе данных, но запретить доступ к нему из других Pod. Для работы NetworkPolicy сетевой плагин кластера должен её поддерживать.", navTitle: "Что такое NetworkPolicy?" }
    ]
  },
  {
    id: "section-19", name: "Операторы", cards: [
        { question: "Что такое cert-manager и для чего он нужен?", answer: "cert-manager — это набор Kubernetes-контроллеров для автоматического управления TLS-сертификатами. Он может получать сертификаты у настроенного центра сертификации, создавать и обновлять их, а также следить за сроком действия. Его используют, чтобы автоматизировать выпуск и продление HTTPS-сертификатов для Ingress и других сервисов, не выполняя эти действия вручную.", navTitle: "cert-manager: сертификаты TLS" },
        { question: "Что такое CNI Calico и для чего он нужен?", answer: "Calico — это сетевое решение для Kubernetes, которое реализует CNI: подключает Pod к сети и обеспечивает сетевую связность между ними и узлами. Дополнительно Calico поддерживает сетевые политики, позволяющие задавать, какой трафик разрешён между Pod. Calico — именно CNI-плагин и сетевой компонент, а не Kubernetes Operator в строгом смысле.", navTitle: "CNI Calico: сеть и NetworkPolicy" },
        { question: "Что такое Longhorn и для чего он нужен?", answer: "Longhorn — это распределённая система блочного хранения для Kubernetes. Она создаёт Persistent Volume для Pod, распределяет данные между узлами и поддерживает репликацию томов и создание снимков. Longhorn используют, чтобы предоставить приложениям постоянное хранилище в кластере, в том числе на bare-metal-инфраструктуре.", navTitle: "Longhorn: постоянное хранилище" },
        { question: "Что такое VictoriaMetrics и для чего она используется?", answer: "VictoriaMetrics — это система хранения и обработки временных рядов, предназначенная в том числе для метрик мониторинга. Она принимает метрики, хранит их и позволяет выполнять запросы к ним. В Kubernetes её используют как backend для метрик Prometheus; VictoriaMetrics Operator помогает управлять компонентами и ресурсами VictoriaMetrics через Kubernetes API.", navTitle: "VictoriaMetrics: хранение метрик" },
        { question: "Что такое External Secrets Operator и для чего он нужен?", answer: "External Secrets Operator — это Kubernetes-контроллер, который получает секретные данные из внешних систем хранения секретов, например HashiCorp Vault или облачных Secret Manager, и создаёт либо обновляет на их основе объекты Secret в Kubernetes. Он нужен, чтобы не хранить исходные секреты в Git и автоматически синхронизировать их из внешнего хранилища.", navTitle: "External Secrets Operator: синхронизация Secret" },
        { question: "Что такое MetalLB и для чего он нужен?", answer: "MetalLB — это реализация сетевого балансировщика для Kubernetes-кластеров, работающих без облачного провайдера, например bare-metal. Она позволяет Service типа LoadBalancer получать внешний IP-адрес из заданного пула и объявляет этот адрес в сети с помощью L2 или BGP. MetalLB не является Kubernetes Operator в строгом смысле: это реализация LoadBalancer для таких кластеров.", navTitle: "MetalLB: LoadBalancer для bare-metal" },
        { question: "Все ли перечисленные компоненты являются Kubernetes Operator?", answer: "Нет. cert-manager и External Secrets Operator являются контроллерами, автоматизирующими управление ресурсами. Для VictoriaMetrics существует отдельный VictoriaMetrics Operator. Calico — CNI-сетевой плагин, Longhorn — система распределённого хранения, а MetalLB — реализация LoadBalancer для bare-metal-кластеров. В разговорной речи их могут объединять в раздел инфраструктурных операторов и компонентов, но технически это разные типы решений.", navTitle: "Какие из них действительно Operator?" }
    ]
  },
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
