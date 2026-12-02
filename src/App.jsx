import { useMemo, useState } from "react";
import "./App.css";

const sections = [
  {
    "id": "kubernetes",
    "name": "Kubernetes",
    "cards": [
      {
        "question": "Что происходит при `kubectl apply -f pod.yaml`?",
        "answer": "→ Pod реально запущен\nДопустим:\napiVersion: v1\nkind: Pod\nmetadata:\n  name: nginx\nspec:\n  containers:\n    - name: nginx\n      image: nginx:1.27\n      resources:\n        requests:\n          cpu: “500m”\n          memory: “512Mi”\n        limits:\n          cpu: “1”\n          memory: “1Gi”\n      ports:\n        - containerPort: 80\nТы выполняешь:\nkubectl apply -f pod.yaml\nШаг 1. kubectl\nkubectl:\n1. читает YAML;\n2. понимает apiVersion, kind, metadata, spec;\n3. формирует HTTP-запрос к Kubernetes API;\n4. отправляет его на kube-apiserver.\nВажно:\nkubectl НЕ создаёт Pod на сервере напрямую.\nОн только разговаривает с API Server.",
        "navTitle": "Что происходит при `kubectl apply -f pod.yaml`?"
      },
      {
        "question": "kube-apiserver",
        "answer": "Запрос приходит в:\nkube-apiserver\nAPI Server делает несколько вещей:\nAuthentication\n      ↓\nAuthorization\n      ↓\nAdmission\n      ↓\nValidation\n      ↓\nPersistence\nAuthentication\nКто ты?\nНапример:\ncertificate\nservice account token\nOIDC\nAuthorization\nИмеешь ли ты право создать Pod?\nНапример:\nRBAC\nПроверяется:\nuser → role → permission\nAdmission\nЗдесь могут работать:\n• Mutating Admission Webhook\n• Validating Admission Webhook\n• встроенные admission controllers\nНапример, webhook может автоматически добавить:\nresources:\n  requests:\n    cpu: 100m\nили sidecar:\napp container\nsidecar container\nValidation\nAPI Server проверяет, что объект соответствует Kubernetes API.\nПосле этого объект записывается в:\netcd",
        "navTitle": "kube-apiserver"
      },
      {
        "question": "etcd",
        "answer": "etcd хранит желаемое состояние Kubernetes.\nНапример:\nPod nginx должен существовать\nimage = nginx:1.27\nreplicas = ...\nresources = ...\nНо etcd не запускает контейнер.\nОн просто хранит состояние.\nПолучается:\nkubectl\n   ↓\nkube-apiserver\n   ↓\nauthentication / authorization / admission\n   ↓\netcd\nPod уже существует как объект Kubernetes, но контейнер ещё не запущен.",
        "navTitle": "etcd"
      },
      {
        "question": "Scheduler",
        "answer": "Появляется:\nkube-scheduler\nScheduler смотрит на Pod, у которого ещё нет:\nspec.nodeName\nТо есть Pod ещё не назначен на конкретную Node.\nScheduler выбирает:\nPod → Node\nНапример:\nPod nginx\n    ↓\nnode-1",
        "navTitle": "Scheduler"
      },
      {
        "question": "Как Scheduler выбирает Node",
        "answer": "Основные вещи:\nRequests\nНапример:\nresources:\n  requests:\n    cpu: 500m\n    memory: 512Mi\nScheduler смотрит именно на requests при планировании.\nЕсли Node:\nCPU allocatable = 4 CPU\nа уже занято requests:\n3.7 CPU\nто Pod с:\n500m\nтуда нормально не запланируется.",
        "navTitle": "Как Scheduler выбирает Node"
      },
      {
        "question": "Requests ≠ реальное потребление",
        "answer": "Допустим:\nrequests:\n  cpu: 500m\n\nlimits:\n  cpu: 1\nScheduler говорит:\nМне нужно зарезервировать под этот Pod 0.5 CPU.\nНо приложение реально может потреблять:\n100m\nили:\n800m\nили упереться в:\n1 CPU\nRequests используются прежде всего для планирования и QoS, а limits задают ограничения.",
        "navTitle": "Requests ≠ реальное потребление"
      },
      {
        "question": "Что ещё учитывает Scheduler",
        "answer": "Кроме ресурсов:\nnodeSelector\nnodeSelector:\n  disktype: ssd\nPod можно поставить только на Node с соответствующим label.\nAffinity\nНапример:\nхочу быть рядом с Pod X\nили:\nхочу на определённых Node\nAnti-affinity\nНапример:\nне хочу, чтобы два экземпляра приложения оказались на одной Node\nTaints / tolerations\nNode:\ntaint\nPod:\ntoleration\nБез подходящей toleration Pod туда не попадёт.\ntopology spread constraints\nРаспределение Pod’ов между:\nnodes\nzones\nregions\nи т.д.",
        "navTitle": "Что ещё учитывает Scheduler"
      },
      {
        "question": "Scheduler назначает Node",
        "answer": "Scheduler в итоге записывает:\nspec:\n  nodeName: node-1\nТо есть:\nPod\n ↓\nnode-1\nНо контейнер всё ещё не запущен.",
        "navTitle": "Scheduler назначает Node"
      },
      {
        "question": "kubelet",
        "answer": "На node-1 работает:\nkubelet\nKubelet постоянно следит за API Server и получает информацию:\nНа этой Node должен существовать Pod nginx.\nKubelet начинает приводить фактическое состояние к желаемому.\nЭто ключевая идея Kubernetes:\nDesired State\n      ↓\nControllers / kubelet\n      ↓\nActual State",
        "navTitle": "kubelet"
      },
      {
        "question": "kubelet → CRI",
        "answer": "Kubelet сам не запускает контейнеры напрямую.\nОн обращается к:\nContainer Runtime\nчерез:\nCRI\nНапример:\nkubelet\n   ↓\nCRI\n   ↓\ncontainerd\nВ современных Kubernetes часто:\nkubelet\n   ↓\ncontainerd",
        "navTitle": "kubelet → CRI"
      },
      {
        "question": "containerd",
        "answer": "Работает container runtime.\nContainerd отвечает за:\n• image management;\n• создание контейнеров;\n• запуск контейнеров;\n• lifecycle.\nНо здесь есть интересный момент.\nContainerd сам обычно использует:\ncontainerd\n    ↓\ncontainerd-shim\n    ↓\nrunc",
        "navTitle": "containerd"
      },
      {
        "question": "Где появляется runc",
        "answer": "runc — это OCI runtime.\nОн непосредственно занимается созданием Linux container environment.\nУпрощённо:\nkubelet\n   ↓\nCRI\n   ↓\ncontainerd\n   ↓\ncontainerd-shim\n   ↓\nrunc\n   ↓\nLinux namespaces\ncgroups\ncapabilities\nrootfs\nprocess\nrunc создаёт изолированный процесс.\nНапример:\nPID namespace\nNET namespace\nMOUNT namespace\nUTS namespace\nIPC namespace\nи применяет:\ncgroups",
        "navTitle": "Где появляется runc"
      },
      {
        "question": "А где image?",
        "answer": "Если image:\nnginx:1.27\nещё отсутствует на Node:\ncontainerd\n   ↓\npull image\n   ↓\nregistry\nНапример:\nDocker Hub\nПосле этого image оказывается локально.",
        "navTitle": "А где image?"
      },
      {
        "question": "Создание Pod sandbox",
        "answer": "Pod — это не просто один контейнер.\nKubernetes создаёт специальный pause container / Pod sandbox.\nУпрощённо:\nPod\n├── pause\n├── nginx\n└── sidecar\nPause-контейнер держит сетевой namespace Pod.\nПоэтому контейнеры внутри одного Pod могут использовать:\nlocalhost\nмежду собой.\nНапример:\nnginx:80\nsidecar → localhost:80",
        "navTitle": "Создание Pod sandbox"
      },
      {
        "question": "CNI",
        "answer": "После создания Pod sandbox Kubernetes должен дать Pod сеть.\nContainer runtime / kubelet взаимодействует с:\nCNI\nНапример:\nCalico\nCilium\nFlannel\nCNI делает примерно:\nсоздать network namespace\n       ↓\nсоздать veth pair\n       ↓\nодин конец → Pod\n       ↓\nвторой → Node network\n       ↓\nназначить IP\n       ↓\nнастроить маршруты\nВ результате:\nPod\nIP: 10.244.x.x",
        "navTitle": "CNI"
      },
      {
        "question": "Потом запускается application container",
        "answer": "Далее:\nrunc\n   ↓\nnginx process\nи Pod становится примерно:\nPod\n│\n├── pause\n│\n└── nginx\n      └── nginx process\nKubelet получает статус и через API Server обновляет:\nstatus:\n  phase: Running",
        "navTitle": "Потом запускается application container"
      },
      {
        "question": "А теперь самое интересное: Probes",
        "answer": "Допустим:\nlivenessProbe:\n  httpGet:\n    path: /health\n    port: 80\n\nreadinessProbe:\n  httpGet:\n    path: /ready\n    port: 80\n\nstartupProbe:\n  httpGet:\n    path: /startup\n    port: 80\nЭто три разных механизма.",
        "navTitle": "А теперь самое интересное: Probes"
      },
      {
        "question": "Startup Probe",
        "answer": "startupProbe отвечает:\nПриложение вообще успело запуститься?\nНапример, приложение стартует 60 секунд.\nБез startupProbe:\ncontainer starts\n↓\nlivenessProbe\n↓\nfailure\n↓\nrestart\n↓\nlivenessProbe\n↓\nfailure\n↓\nrestart\nПолучается прекрасный Kubernetes-цирк.\nС startupProbe:\nstartupProbe\n   ↓\nждём запуска приложения\n   ↓\nsuccess\n   ↓\nначинаются liveness/readiness\nПока startup probe не прошла успешно, Kubernetes не применяет liveness/readiness проверки обычным образом.",
        "navTitle": "Startup Probe"
      },
      {
        "question": "Readiness Probe",
        "answer": "Она отвечает:\nМожно ли сейчас отправлять этому Pod пользовательский трафик?\nНапример:\nPod запускается\n       ↓\nreadiness = FAIL\n       ↓\nPod НЕ должен получать Service traffic\n       ↓\nприложение готово\n       ↓\nreadiness = SUCCESS\n       ↓\nPod становится Ready\nОчень важное различие:\nReadiness FAIL не перезапускает контейнер.\nPod просто считается неготовым.",
        "navTitle": "Readiness Probe"
      },
      {
        "question": "Liveness Probe",
        "answer": "Отвечает:\nПриложение живо или его нужно перезапустить?\nНапример:\nliveness = FAIL\n      ↓\nkubelet\n      ↓\nrestart container\nТо есть:\nReadiness\n→ убрать из трафика\n\nLiveness\n→ перезапустить контейнер",
        "navTitle": "Liveness Probe"
      },
      {
        "question": "Как трафик попадает в Pod",
        "answer": "Допустим:\nClient\n   ↓\nService\n   ↓\nPod\nService выбирает Pod через labels:\nselector:\n  app: nginx\nНапример:\nService\n   │\n   ├── Pod nginx-1\n   ├── Pod nginx-2\n   └── Pod nginx-3\nНо важный момент:\nPod должен быть Ready, чтобы нормально участвовать в endpoints для обычного Service traffic.\nУпрощённо:\nreadiness probe\n      ↓\nReady\n      ↓\nEndpointSlice\n      ↓\nService routing\n      ↓\nPod",
        "navTitle": "Как трафик попадает в Pod"
      },
      {
        "question": "kube-proxy / dataplane",
        "answer": "Дальше трафик реализуется через Kubernetes network dataplane.\nВ классическом варианте:\nService ClusterIP\n       ↓\nkube-proxy\n       ↓\niptables / IPVS\n       ↓\nPod IP\nНо современные CNI могут использовать собственную dataplane-реализацию, например eBPF.\nПоэтому на собеседовании лучше говорить:\nService предоставляет стабильный виртуальный IP и выбирает backend’ы через EndpointSlice, а конкретная реализация dataplane зависит от CNI и сетевой конфигурации кластера.\nЭто гораздо сильнее, чем механически повторять:\nkube-proxy всегда делает iptables.\nПотому что мир, к сожалению, не обязан соответствовать твоему конспекту.",
        "navTitle": "kube-proxy / dataplane"
      },
      {
        "question": "Вся цепочка целиком",
        "answer": "Полная цепочка:\nkubectl apply -f pod.yaml\n        │\n▼\n   kube-apiserver\n        │\n        ├── Authentication\n        ├── Authorization\n        ├── Admission\n        └── Validation\n        │\n        ▼\n      etcd\n        │\n        ▼\n kube-scheduler\n        │\n        │ выбирает Node\n        ▼\n     node-1\n        │\n      kubelet\n        │\n        ▼\n       CRI\n        │\n        ▼\n   containerd\n        │\n        ├── pull image\n        │\n        ├── Pod sandbox\n        │\n        ▼\n       CNI\n        │\n        ├── network namespace\n        ├── IP\n        └── routing\n        │\n        ▼\ncontainerd-shim\n        │\n        ▼\n       runc\n        │\n        ├── namespaces\n        ├── cgroups\n        ├── rootfs\n        └── process\n        │\n        ▼\n   application\n        │\n        ├── startupProbe\n        │\n        ├── readinessProbe\n        │       │\n        │       ▼\n        │   EndpointSlice\n        │       │\n        │       ▼\n        │     Service\n        │\n        └── livenessProbe\n                │\n                ▼\n          restart container",
        "navTitle": "Вся цепочка целиком"
      },
      {
        "question": "Что такое Deployment?",
        "answer": "Deployment управляет ReplicaSet и обеспечивает заданное количество Pod’ов для stateless-приложения.\n\nОсновные задачи:\n• создание и обновление ReplicaSet;\n• поддержание нужного количества Pod’ов;\n• rolling update;\n• rollback предыдущей версии.\n\nСвязь:\nDeployment\n   ↓\nReplicaSet\n   ↓\nPod’ы",
        "navTitle": "Deployment"
      },
      {
        "question": "Что такое ReplicaSet?",
        "answer": "ReplicaSet поддерживает заданное количество одинаковых Pod’ов.\n\nЕсли один Pod удалился или упал, ReplicaSet создаёт новый, чтобы вернуть фактическое количество Pod’ов к desired replicas.\n\nОбычно ReplicaSet создаётся и управляется Deployment.",
        "navTitle": "ReplicaSet"
      },
      {
        "question": "Что такое StatefulSet?",
        "answer": "StatefulSet используется для приложений, которым нужна стабильная идентичность Pod’ов и состояние.\n\nPod’ы StatefulSet имеют стабильные имена и могут иметь собственные PersistentVolume через volumeClaimTemplates.\n\nПример имён:\napp-0\napp-1\napp-2",
        "navTitle": "StatefulSet"
      },
      {
        "question": "Что такое DaemonSet?",
        "answer": "DaemonSet обеспечивает запуск Pod’а на каждой подходящей Node.\n\nПри добавлении новой Node DaemonSet создаёт на ней Pod автоматически.\n\nТипичные применения:\n• node-level monitoring;\n• log collectors;\n• сетевые агенты.",
        "navTitle": "DaemonSet"
      },
      {
        "question": "Что такое taints и tolerations?",
        "answer": "Taint задаётся на Node и запрещает размещение Pod’ов, если у них нет соответствующей toleration.\n\nNode:\ntaint\n   ↓\nPod\n   ↓\ntoleration\n\nTaint действует как ограничение на Node, а toleration разрешает конкретному Pod находиться на такой Node. Toleration сама по себе не заставляет Pod выбрать эту Node.",
        "navTitle": "Taints и tolerations"
      },
      {
        "question": "Что такое affinity и anti-affinity?",
        "answer": "Affinity задаёт предпочтения или требования к размещению Pod’а относительно Node или других Pod’ов.\n\nAnti-affinity задаёт предпочтение или требование не размещать Pod рядом с определёнными Pod’ами.\n\nПримеры:\n• affinity: запускать Pod на Node с нужным label;\n• pod affinity: размещать Pod рядом с определённым приложением;\n• pod anti-affinity: распределять реплики приложения по разным Node.",
        "navTitle": "Affinity и anti-affinity"
      },
      {
        "question": "Как устроен Ingress?",
        "answer": "Ingress описывает правила входящего HTTP/HTTPS-трафика в кластер.\n\nУпрощённо:\nClient\n   ↓\nIngress Controller\n   ↓\nService\n   ↓\nPod\n\nIngress сам по себе не является прокси-сервером. Фактическую обработку трафика выполняет Ingress Controller, например NGINX Ingress Controller.",
        "navTitle": "Ingress"
      },
      {
        "question": "Как диагностировать Pod в статусе Pending?",
        "answer": "Сначала:\nkubectl get pod <pod>\nkubectl describe pod <pod>\n\nВ `describe` нужно смотреть Events.\n\nТипичные причины:\n• Pod не удалось запланировать на Node;\n• недостаточно ресурсов по requests;\n• taints без подходящей toleration;\n• affinity / nodeSelector не позволяют выбрать Node;\n• проблемы с PVC, если Pod ожидает volume.\n\nСледующий шаг зависит от причины, указанной в Events.",
        "navTitle": "Диагностика Pending"
      },
      {
        "question": "Как диагностировать CrashLoopBackOff?",
        "answer": "Сначала:\nkubectl get pod <pod>\nkubectl describe pod <pod>\nkubectl logs <pod> --previous\n\n`CrashLoopBackOff` означает, что контейнер завершается, Kubernetes пытается его перезапустить и увеличивает задержку между попытками.\n\nНужно проверить:\n• логи предыдущего запуска;\n• Exit Code;\n• Events;\n• liveness/startup probes;\n• command/args;\n• OOMKilled и лимит памяти.",
        "navTitle": "Диагностика CrashLoopBackOff"
      },
      {
        "question": "Как диагностировать ImagePullBackOff?",
        "answer": "Сначала:\nkubectl describe pod <pod>\n\nОсновная информация обычно находится в Events.\n\nНужно проверить:\n• правильность имени и тега image;\n• доступность registry;\n• imagePullSecrets для приватного registry;\n• права доступа к image;\n• сетевое соединение Node с registry.\n\n`ImagePullBackOff` означает, что Kubernetes не смог скачать image и будет повторять попытки с увеличивающейся задержкой.",
        "navTitle": "Диагностика ImagePullBackOff"
      },
      {
        "question": "Как диагностировать другие проблемные статусы Pod?",
        "answer": "Базовый порядок диагностики:\nkubectl get pod <pod> -o wide\nkubectl describe pod <pod>\nkubectl logs <pod>\nkubectl logs <pod> --previous\n\nСмотреть нужно прежде всего:\n• STATUS;\n• Conditions;\n• Events;\n• состояние контейнеров;\n• restart count;\n• Exit Code;\n• probes;\n• requests/limits.\n\nЧастые состояния и ошибки: ErrImagePull, CreateContainerConfigError, RunContainerError, OOMKilled, ContainerCreating. Причина обычно видна в Events, state контейнера и логах.",
        "navTitle": "Диагностика статусов Pod"
      },
      {
        "question": "В чём отличие PV от PVC?",
        "answer": "PV (PersistentVolume) — ресурс Kubernetes, представляющий доступное постоянное хранилище.\n\nPVC (PersistentVolumeClaim) — запрос приложения на определённый объём и параметры хранилища.\n\nУпрощённо:\nPod\n ↓\nPVC\n ↓\nPV\n ↓\nStorage\n\nPVC запрашивает storage, а PV предоставляет его. PV может быть создан заранее или динамически создан через StorageClass.",
        "navTitle": "PV vs PVC"
      },
      {
        "question": "Что особенно важно знать для мок-собеса",
        "answer": "Pod lifecycle\n• Pending\n• Running\n• Succeeded\n• Failed\n• Unknown\nScheduler\n• requests\n• limits\n• affinity\n• anti-affinity\n• taints\n• tolerations\n• nodeSelector\n• topology spread\nResources\nЗнать:\nrequests\nlimits\nQoS classes\ncgroups\nCPU throttling\nmemory OOM\nОсобенно:\nGuaranteed\nBurstable\nBestEffort\nRuntime\nЗнать цепочку:\nkubelet\n→ CRI\n→ containerd\n→ shim\n→ runc\n→ Linux kernel\nNetwork\nPod IP\nCNI\nService\nClusterIP\nEndpointSlice\nkube-proxy\niptables/IPVS/eBPF\nIngress\nProbes\nОтличать:\nstartup\nreadiness\nliveness",
        "navTitle": "Что особенно важно знать для мок-собеса"
      }
    ]
  },
  {
    "id": "terraform",
    "name": "Terraform",
    "cards": [
      {
        "question": "Terraform: вторая часть собеса",
        "answer": "Вторая часть собеседования по Terraform: без привязки к провайдерам, структура организации, imports, loops, state. Основной фокус — Terraform Core, а не AWS resource’ы.\nСтруктура\nНужно понимать:\nmain.tf\nvariables.tf\noutputs.tf\nlocals.tf\nproviders.tf\nversions.tf\nterraform.tfvars\nИ главное:\nroot module\n    ↓\nchild module\nНапример:\ninfrastructure/\n├── environments/\n│   ├── dev/\n│   └── prod/\n│\n└── modules/\n    ├── network/\n    ├── compute/\n    └── database/",
        "navTitle": "Terraform: вторая часть собеса"
      },
      {
        "question": "Terraform modules",
        "answer": "\nmodule “network” {\n  source = “../../modules/network”\n\n  cidr = var.cidr\n}\nЧто происходит:\nroot module\n     ↓\nchild module\n     ↓\nvariables\n     ↓\nresources\n     ↓\noutputs\n     ↓\nroot module",
        "navTitle": "Terraform modules"
      },
      {
        "question": "count",
        "answer": "Например:\nresource “example” “server” {\n  count = 3\n}\nПолучишь:\nexample.server[0]\nexample.server[1]\nexample.server[2]\nГлавная проблема count:\nесли удалить элемент из середины списка, индексы могут сдвинуться.\nПоэтому для идентифицируемых объектов часто лучше:\nfor_each",
        "navTitle": "count"
      },
      {
        "question": "for_each",
        "answer": "resource “example” “server” {\n  for_each = {\n    web = “web-server”\n    db  = “database”\n  }\n\n  name = each.value\n}\nАдреса:\nexample.server[“web”]\nexample.server[“db”]\nЭто стабильнее, если объектам соответствуют ключи.",
        "navTitle": "for_each"
      },
      {
        "question": "for",
        "answer": "Например:\n[for x in var.users : upper(x)]\nили:\n{\n  for user in var.users :\n  user => upper(user)\n}\nНужно понимать разницу:\nfor expression\nи:\nfor_each meta-argument\nЭто не одно и то же.",
        "navTitle": "for"
      },
      {
        "question": "Terraform state",
        "answer": "Terraform имеет:\nconfiguration\n      ↓\nstate\n      ↓\nreal infrastructure\nState нужен Terraform, чтобы понимать:\nкакой объект конфигурации соответствует какому реальному объекту.\n\n\nterraform plan\nСравнивает:\nconfiguration\n      +\nstate\n      +\nrefresh/current remote state\n      ↓\ndesired changes\n\n\nterraform apply\nСоздаёт изменения, которые были рассчитаны Terraform.\nПосле применения:\nstate\nобновляется.",
        "navTitle": "Terraform state"
      },
      {
        "question": "Import",
        "answer": "Допустим, ресурс уже существует:\nreal infrastructure\nно Terraform его не знает.\nМожно выполнить:\nterraform import ...\nСмысл:\nexisting resource\n       ↓\nTerraform state\nНо import не создаёт Terraform configuration автоматически в классическом понимании процесса.\nПосле импорта всё равно нужна соответствующая декларация ресурса в `.tf`.\nВ современных версиях Terraform также существуют декларативные `import` blocks.",
        "navTitle": "Import"
      },
      {
        "question": "State commands",
        "answer": "\nterraform state list\nterraform state show\nterraform state mv\nterraform state rm\nИ понимать, что они делают.\nОсобенно:\nterraform state rm\nне удаляет реальный ресурс.\nОн убирает объект из Terraform state.\nПосле этого Terraform может решить:\nА где мой ресурс? Я его больше не отслеживаю.",
        "navTitle": "State commands"
      },
      {
        "question": "Remote State",
        "answer": "В командной работе state обычно хранится удалённо, а не в локальном `terraform.tfstate` на рабочей машине.\nА используется:\nremote backend\nЗачем:\n• общий state;\n• locking;\n• совместная работа;\n• сохранность;\n• централизованное хранение.",
        "navTitle": "Remote State"
      }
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
  const [activeSectionId, setActiveSectionId] = useState("kubernetes");
  const [flashIndex, setFlashIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [randomMode, setRandomMode] = useState(false);
  const [randomDeck, setRandomDeck] = useState([]);
  const [randomFinished, setRandomFinished] = useState(false);

  const activeSection = sections.find(section => section.id === activeSectionId) || sections[0];

  const startRandomSession = () => {
    const allCards = sections
      .filter(section => section.id === "kubernetes" || section.id === "terraform")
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
