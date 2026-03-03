import type { AppStoreItem, InstalledApp, ProjectTemplate } from '@/types';

export const mockAppStoreItems: AppStoreItem[] = [
  // ---- Infrastructure: Database ----
  {
    id: 'mysql', name: 'MySQL', description: '世界上最流行的开源关系型数据库', category: 'database', icon: 'mysql', version: '8.0.35',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  mysql:\n    image: mysql:8.0.35\n    container_name: mysql\n    environment:\n      MYSQL_ROOT_PASSWORD: \${MYSQL_ROOT_PASSWORD}\n      MYSQL_DATABASE: \${MYSQL_DATABASE}\n    ports:\n      - "\${MYSQL_PORT}:3306"\n    volumes:\n      - mysql_data:/var/lib/mysql\n    command: --default-authentication-plugin=mysql_native_password\nvolumes:\n  mysql_data:`,
    defaultEnv: [
      { id: '1', key: 'MYSQL_ROOT_PASSWORD', value: 'root123', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '2', key: 'MYSQL_DATABASE', value: 'mydb', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '3', key: 'MYSQL_PORT', value: '3306', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 3306, host: 3306, description: 'MySQL服务端口' }],
    volumes: [{ container: '/var/lib/mysql', host: 'mysql_data', description: '数据持久化目录' }],
    installGuide: '安装完成后，使用 root 用户和设置的密码连接数据库。',
    tags: ['SQL', 'RDBMS'],
  },
  {
    id: 'postgresql', name: 'PostgreSQL', description: '功能强大的开源对象关系型数据库', category: 'database', icon: 'postgresql', version: '16.1',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  postgres:\n    image: postgres:16.1-alpine\n    container_name: postgres\n    environment:\n      POSTGRES_USER: \${POSTGRES_USER}\n      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}\n      POSTGRES_DB: \${POSTGRES_DB}\n    ports:\n      - "\${POSTGRES_PORT}:5432"\n    volumes:\n      - postgres_data:/var/lib/postgresql/data\nvolumes:\n  postgres_data:`,
    defaultEnv: [
      { id: '6', key: 'POSTGRES_USER', value: 'postgres', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '7', key: 'POSTGRES_PASSWORD', value: 'postgres123', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '8', key: 'POSTGRES_DB', value: 'postgres', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '9', key: 'POSTGRES_PORT', value: '5432', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 5432, host: 5432, description: 'PostgreSQL服务端口' }],
    volumes: [{ container: '/var/lib/postgresql/data', host: 'postgres_data', description: '数据持久化目录' }],
    installGuide: '默认用户名为 postgres，安装后请修改默认密码。',
    tags: ['SQL', 'RDBMS'],
  },

  // ---- Infrastructure: Cache ----
  {
    id: 'redis', name: 'Redis', description: '高性能键值存储数据库，常用于缓存', category: 'cache', icon: 'redis', version: '7.2.3',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  redis:\n    image: redis:7.2.3-alpine\n    container_name: redis\n    command: redis-server --requirepass \${REDIS_PASSWORD}\n    ports:\n      - "\${REDIS_PORT}:6379"\n    volumes:\n      - redis_data:/data\nvolumes:\n  redis_data:`,
    defaultEnv: [
      { id: '4', key: 'REDIS_PASSWORD', value: 'redis123', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '5', key: 'REDIS_PORT', value: '6379', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 6379, host: 6379, description: 'Redis服务端口' }],
    volumes: [{ container: '/data', host: 'redis_data', description: '数据持久化目录' }],
    installGuide: '连接时需要使用设置的密码进行认证。',
    tags: ['缓存', 'NoSQL'],
  },

  // ---- Infrastructure: MQ ----
  {
    id: 'rabbitmq', name: 'RabbitMQ', description: '开源消息队列中间件', category: 'mq', icon: 'rabbitmq', version: '3.12.8',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  rabbitmq:\n    image: rabbitmq:3.12.8-management-alpine\n    container_name: rabbitmq\n    environment:\n      RABBITMQ_DEFAULT_USER: \${RABBITMQ_USER}\n      RABBITMQ_DEFAULT_PASS: \${RABBITMQ_PASS}\n    ports:\n      - "\${RABBITMQ_PORT}:5672"\n      - "\${RABBITMQ_MGMT_PORT}:15672"\n    volumes:\n      - rabbitmq_data:/var/lib/rabbitmq\nvolumes:\n  rabbitmq_data:`,
    defaultEnv: [
      { id: '10', key: 'RABBITMQ_USER', value: 'admin', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '11', key: 'RABBITMQ_PASS', value: 'admin123', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '12', key: 'RABBITMQ_PORT', value: '5672', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '13', key: 'RABBITMQ_MGMT_PORT', value: '15672', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 5672, host: 5672, description: 'AMQP协议端口' }, { container: 15672, host: 15672, description: '管理界面端口' }],
    volumes: [{ container: '/var/lib/rabbitmq', host: 'rabbitmq_data', description: '数据持久化目录' }],
    installGuide: '管理界面地址: http://host:15672，使用设置的用户名密码登录。',
    tags: ['消息队列', 'AMQP'],
  },
  {
    id: 'kafka', name: 'Kafka', description: '分布式流处理平台', category: 'mq', icon: 'kafka', version: '3.6.0',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  zookeeper:\n    image: confluentinc/cp-zookeeper:7.5.0\n    environment:\n      ZOOKEEPER_CLIENT_PORT: 2181\n  kafka:\n    image: confluentinc/cp-kafka:7.5.0\n    depends_on:\n      - zookeeper\n    environment:\n      KAFKA_BROKER_ID: 1\n      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181\n      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:\${KAFKA_PORT}\n    ports:\n      - "\${KAFKA_PORT}:9092"`,
    defaultEnv: [{ id: '14', key: 'KAFKA_PORT', value: '9092', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' }],
    ports: [{ container: 9092, host: 9092, description: 'Kafka服务端口' }],
    volumes: [],
    installGuide: '需要同时启动Zookeeper和Kafka服务。',
    tags: ['消息队列', '流处理'],
  },

  // ---- Infrastructure: Search ----
  {
    id: 'elasticsearch', name: 'Elasticsearch', description: '分布式搜索和分析引擎', category: 'search', icon: 'elasticsearch', version: '8.11.0',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  elasticsearch:\n    image: elasticsearch:8.11.0\n    container_name: elasticsearch\n    environment:\n      - discovery.type=single-node\n      - xpack.security.enabled=false\n      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"\n    ports:\n      - "\${ES_PORT}:9200"\n    volumes:\n      - es_data:/usr/share/elasticsearch/data\nvolumes:\n  es_data:`,
    defaultEnv: [{ id: '15', key: 'ES_PORT', value: '9200', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' }],
    ports: [{ container: 9200, host: 9200, description: 'REST API端口' }],
    volumes: [{ container: '/usr/share/elasticsearch/data', host: 'es_data', description: '索引数据目录' }],
    installGuide: '默认关闭安全认证，生产环境请开启。',
    tags: ['搜索', '分析'],
  },

  // ---- Infrastructure: Monitor ----
  {
    id: 'prometheus', name: 'Prometheus', description: '开源监控和告警工具', category: 'monitor', icon: 'prometheus', version: '2.48.0',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  prometheus:\n    image: prom/prometheus:v2.48.0\n    container_name: prometheus\n    ports:\n      - "\${PROMETHEUS_PORT}:9090"\n    volumes:\n      - ./prometheus.yml:/etc/prometheus/prometheus.yml\n      - prometheus_data:/prometheus\nvolumes:\n  prometheus_data:`,
    defaultEnv: [{ id: '16', key: 'PROMETHEUS_PORT', value: '9090', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' }],
    ports: [{ container: 9090, host: 9090, description: 'Web UI端口' }],
    volumes: [{ container: '/prometheus', host: 'prometheus_data', description: '监控数据目录' }],
    installGuide: '需要配置 prometheus.yml 文件来指定监控目标。',
    tags: ['监控', '告警'],
  },
  {
    id: 'grafana', name: 'Grafana', description: '开源数据可视化平台', category: 'monitor', icon: 'grafana', version: '10.2.2',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  grafana:\n    image: grafana/grafana:10.2.2\n    container_name: grafana\n    ports:\n      - "\${GRAFANA_PORT}:3000"\n    volumes:\n      - grafana_data:/var/lib/grafana\n    environment:\n      - GF_SECURITY_ADMIN_PASSWORD=\${GRAFANA_ADMIN_PASSWORD}\nvolumes:\n  grafana_data:`,
    defaultEnv: [
      { id: '17', key: 'GRAFANA_PORT', value: '3000', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '18', key: 'GRAFANA_ADMIN_PASSWORD', value: 'admin', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 3000, host: 3000, description: 'Web UI端口' }],
    volumes: [{ container: '/var/lib/grafana', host: 'grafana_data', description: '配置和数据目录' }],
    installGuide: '默认管理员账号 admin，密码为设置的值。',
    tags: ['监控', '可视化'],
  },

  // ---- Infrastructure: Runtime ----
  {
    id: 'node', name: 'Node.js', description: '基于V8引擎的JavaScript运行时', category: 'runtime', icon: 'node', version: '20.10.0',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  node:\n    image: node:20.10.0-alpine\n    container_name: node-runtime\n    volumes:\n      - ./app:/app\n    working_dir: /app`,
    defaultEnv: [],
    ports: [],
    volumes: [{ container: '/app', host: './app', description: '应用代码目录' }],
    installGuide: 'Node.js运行时环境，可用于运行前端构建工具和Node服务。',
    tags: ['运行时', 'JavaScript'],
  },
  {
    id: 'jdk', name: 'OpenJDK', description: 'Java开发工具包', category: 'runtime', icon: 'java', version: '17.0.9',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  jdk:\n    image: openjdk:17.0.9-slim\n    container_name: jdk-runtime\n    volumes:\n      - ./app:/app\n    working_dir: /app`,
    defaultEnv: [],
    ports: [],
    volumes: [{ container: '/app', host: './app', description: '应用代码目录' }],
    installGuide: 'OpenJDK 17运行时环境，用于编译和运行Java应用。',
    tags: ['运行时', 'Java'],
  },

  // ---- Infrastructure: Tool ----
  {
    id: 'nginx-app', name: 'Nginx', description: '高性能HTTP和反向代理服务器', category: 'tool', icon: 'nginx', version: '1.24.0',
    storeType: 'infrastructure',
    composeYaml: `version: '3.8'\nservices:\n  nginx:\n    image: nginx:1.24.0-alpine\n    container_name: nginx\n    ports:\n      - "\${NGINX_HTTP_PORT}:80"\n      - "\${NGINX_HTTPS_PORT}:443"\n    volumes:\n      - ./conf.d:/etc/nginx/conf.d\n      - ./html:/usr/share/nginx/html`,
    defaultEnv: [
      { id: '19', key: 'NGINX_HTTP_PORT', value: '80', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '20', key: 'NGINX_HTTPS_PORT', value: '443', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 80, host: 80, description: 'HTTP端口' }, { container: 443, host: 443, description: 'HTTPS端口' }],
    volumes: [{ container: '/etc/nginx/conf.d', host: './conf.d', description: '配置文件目录' }, { container: '/usr/share/nginx/html', host: './html', description: '静态文件目录' }],
    installGuide: '安装后在conf.d目录中添加站点配置。',
    tags: ['Web服务器', '反向代理'],
  },

  // ---- Business: Services ----
  {
    id: 'biz-order-api', name: 'order-api', description: '电商平台订单服务', category: 'business_service', icon: 'api', version: 'v2.3.1',
    storeType: 'business',
    sourceProjectId: '1', sourceRepositoryId: 'r1', publishedBy: '张三', publishedAt: '2024-01-10',
    dockerImage: 'registry.company.com/order-api:v2.3.1',
    composeYaml: `version: '3.8'\nservices:\n  order-api:\n    image: registry.company.com/order-api:v2.3.1\n    ports:\n      - "8080:8080"\n    environment:\n      - SPRING_PROFILES_ACTIVE=prod`,
    defaultEnv: [{ id: 'b1', key: 'SPRING_PROFILES_ACTIVE', value: 'prod', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' }],
    ports: [{ container: 8080, host: 8080, description: '服务端口' }],
    volumes: [],
    installGuide: '需要MySQL和Redis环境。',
    tags: ['订单', '微服务', 'Java'],
  },
  {
    id: 'biz-user-service', name: 'user-service', description: '用户中心认证服务', category: 'business_service', icon: 'api', version: 'v1.5.0',
    storeType: 'business',
    sourceProjectId: '2', sourceRepositoryId: 'r7', publishedBy: '李四', publishedAt: '2024-01-09',
    dockerImage: 'registry.company.com/user-service:v1.5.0',
    composeYaml: `version: '3.8'\nservices:\n  user-service:\n    image: registry.company.com/user-service:v1.5.0\n    ports:\n      - "8090:8090"`,
    defaultEnv: [],
    ports: [{ container: 8090, host: 8090, description: '服务端口' }],
    volumes: [],
    installGuide: '需要PostgreSQL和Redis环境。',
    tags: ['用户', '认证', 'Go'],
  },
];

export const mockInstalledApps: InstalledApp[] = [
  { id: 'i1', appId: 'mysql', name: 'MySQL-Prod', version: '8.0.35', hostId: 'prod-01', hostIds: ['1', '5'], status: 'running', env: { MYSQL_PORT: '3306' }, ports: [{ container: 3306, host: 3306 }], createdAt: '2024-01-10' },
  { id: 'i2', appId: 'redis', name: 'Redis-Prod', version: '7.2.3', hostId: 'prod-01', hostIds: ['1', '2'], status: 'running', env: { REDIS_PORT: '6379' }, ports: [{ container: 6379, host: 6379 }], createdAt: '2024-01-10' },
  { id: 'i3', appId: 'rabbitmq', name: 'RabbitMQ-Prod', version: '3.12.8', hostId: 'prod-02', hostIds: ['2'], status: 'running', env: { RABBITMQ_PORT: '5672', RABBITMQ_MGMT_PORT: '15672' }, ports: [{ container: 5672, host: 5672 }, { container: 15672, host: 15672 }], createdAt: '2024-01-15' },
];

export const mockProjectTemplates: ProjectTemplate[] = [
  {
    id: 'tpl-ecommerce',
    name: '电商平台模板',
    description: '包含订单、支付、商品服务和管理后台的完整电商项目模板',
    sourceProjectId: '1',
    techStack: ['Java', 'Vue3', 'MySQL', 'Redis'],
    repositories: [
      { name: 'order-api', type: 'backend', gitUrl: 'git@github.com:templates/order-api.git' },
      { name: 'payment-api', type: 'backend', gitUrl: 'git@github.com:templates/payment-api.git' },
      { name: 'admin-web', type: 'frontend', gitUrl: 'git@github.com:templates/admin-web.git' },
    ],
    composeYaml: `version: '3.8'\nservices:\n  order-api:\n    build: ./order-api\n    ports:\n      - "8080:8080"\n  payment-api:\n    build: ./payment-api\n    ports:\n      - "8081:8081"\n  admin-web:\n    build: ./admin-web\n    ports:\n      - "3000:80"`,
    envTemplate: [],
    publishedBy: '张三',
    publishedAt: '2024-01-10',
    downloads: 128,
  },
  {
    id: 'tpl-microservice',
    name: 'Go微服务模板',
    description: '基于Go和gRPC的微服务项目模板，含用户认证和SSO前端',
    sourceProjectId: '2',
    techStack: ['Go', 'gRPC', 'PostgreSQL', 'Redis'],
    repositories: [
      { name: 'user-service', type: 'backend', gitUrl: 'git@github.com:templates/user-service.git' },
      { name: 'auth-service', type: 'backend', gitUrl: 'git@github.com:templates/auth-service.git' },
      { name: 'sso-web', type: 'frontend', gitUrl: 'git@github.com:templates/sso-web.git' },
    ],
    composeYaml: `version: '3.8'\nservices:\n  user-service:\n    build: ./user-service\n    ports:\n      - "8090:8090"\n  auth-service:\n    build: ./auth-service\n    ports:\n      - "8091:8091"`,
    envTemplate: [],
    publishedBy: '李四',
    publishedAt: '2024-01-09',
    downloads: 56,
  },
];
