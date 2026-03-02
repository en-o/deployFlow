import type { AppStoreItem, InstalledApp } from '@/types';

export const mockAppStoreItems: AppStoreItem[] = [
  {
    id: 'mysql', name: 'MySQL', description: '世界上最流行的开源关系型数据库', category: 'database', icon: 'mysql', version: '8.0.35',
    composeYaml: `version: '3.8'\nservices:\n  mysql:\n    image: mysql:8.0.35\n    container_name: mysql\n    environment:\n      MYSQL_ROOT_PASSWORD: \${MYSQL_ROOT_PASSWORD}\n      MYSQL_DATABASE: \${MYSQL_DATABASE}\n    ports:\n      - "\${MYSQL_PORT}:3306"\n    volumes:\n      - mysql_data:/var/lib/mysql\n    command: --default-authentication-plugin=mysql_native_password\nvolumes:\n  mysql_data:`,
    defaultEnv: [
      { id: '1', key: 'MYSQL_ROOT_PASSWORD', value: 'root123', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '2', key: 'MYSQL_DATABASE', value: 'mydb', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '3', key: 'MYSQL_PORT', value: '3306', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 3306, host: 3306, description: 'MySQL服务端口' }],
    volumes: [{ container: '/var/lib/mysql', host: 'mysql_data', description: '数据持久化目录' }],
    installGuide: '安装完成后，使用 root 用户和设置的密码连接数据库。',
  },
  {
    id: 'redis', name: 'Redis', description: '高性能键值存储数据库，常用于缓存', category: 'cache', icon: 'redis', version: '7.2.3',
    composeYaml: `version: '3.8'\nservices:\n  redis:\n    image: redis:7.2.3-alpine\n    container_name: redis\n    command: redis-server --requirepass \${REDIS_PASSWORD}\n    ports:\n      - "\${REDIS_PORT}:6379"\n    volumes:\n      - redis_data:/data\nvolumes:\n  redis_data:`,
    defaultEnv: [
      { id: '4', key: 'REDIS_PASSWORD', value: 'redis123', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '5', key: 'REDIS_PORT', value: '6379', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 6379, host: 6379, description: 'Redis服务端口' }],
    volumes: [{ container: '/data', host: 'redis_data', description: '数据持久化目录' }],
    installGuide: '连接时需要使用设置的密码进行认证。',
  },
  {
    id: 'postgresql', name: 'PostgreSQL', description: '功能强大的开源对象关系型数据库', category: 'database', icon: 'postgresql', version: '16.1',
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
  },
  {
    id: 'rabbitmq', name: 'RabbitMQ', description: '开源消息队列中间件', category: 'mq', icon: 'rabbitmq', version: '3.12.8',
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
  },
  {
    id: 'kafka', name: 'Kafka', description: '分布式流处理平台', category: 'mq', icon: 'kafka', version: '3.6.0',
    composeYaml: `version: '3.8'\nservices:\n  zookeeper:\n    image: confluentinc/cp-zookeeper:7.5.0\n    environment:\n      ZOOKEEPER_CLIENT_PORT: 2181\n  kafka:\n    image: confluentinc/cp-kafka:7.5.0\n    depends_on:\n      - zookeeper\n    environment:\n      KAFKA_BROKER_ID: 1\n      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181\n      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:\${KAFKA_PORT}\n    ports:\n      - "\${KAFKA_PORT}:9092"`,
    defaultEnv: [{ id: '14', key: 'KAFKA_PORT', value: '9092', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' }],
    ports: [{ container: 9092, host: 9092, description: 'Kafka服务端口' }],
    volumes: [],
    installGuide: '需要同时启动Zookeeper和Kafka服务。',
  },
  {
    id: 'elasticsearch', name: 'Elasticsearch', description: '分布式搜索和分析引擎', category: 'search', icon: 'elasticsearch', version: '8.11.0',
    composeYaml: `version: '3.8'\nservices:\n  elasticsearch:\n    image: elasticsearch:8.11.0\n    container_name: elasticsearch\n    environment:\n      - discovery.type=single-node\n      - xpack.security.enabled=false\n      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"\n    ports:\n      - "\${ES_PORT}:9200"\n    volumes:\n      - es_data:/usr/share/elasticsearch/data\nvolumes:\n  es_data:`,
    defaultEnv: [{ id: '15', key: 'ES_PORT', value: '9200', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' }],
    ports: [{ container: 9200, host: 9200, description: 'REST API端口' }],
    volumes: [{ container: '/usr/share/elasticsearch/data', host: 'es_data', description: '索引数据目录' }],
    installGuide: '默认关闭安全认证，生产环境请开启。',
  },
  {
    id: 'prometheus', name: 'Prometheus', description: '开源监控和告警工具', category: 'monitor', icon: 'prometheus', version: '2.48.0',
    composeYaml: `version: '3.8'\nservices:\n  prometheus:\n    image: prom/prometheus:v2.48.0\n    container_name: prometheus\n    ports:\n      - "\${PROMETHEUS_PORT}:9090"\n    volumes:\n      - ./prometheus.yml:/etc/prometheus/prometheus.yml\n      - prometheus_data:/prometheus\nvolumes:\n  prometheus_data:`,
    defaultEnv: [{ id: '16', key: 'PROMETHEUS_PORT', value: '9090', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' }],
    ports: [{ container: 9090, host: 9090, description: 'Web UI端口' }],
    volumes: [{ container: '/prometheus', host: 'prometheus_data', description: '监控数据目录' }],
    installGuide: '需要配置 prometheus.yml 文件来指定监控目标。',
  },
  {
    id: 'grafana', name: 'Grafana', description: '开源数据可视化平台', category: 'monitor', icon: 'grafana', version: '10.2.2',
    composeYaml: `version: '3.8'\nservices:\n  grafana:\n    image: grafana/grafana:10.2.2\n    container_name: grafana\n    ports:\n      - "\${GRAFANA_PORT}:3000"\n    volumes:\n      - grafana_data:/var/lib/grafana\n    environment:\n      - GF_SECURITY_ADMIN_PASSWORD=\${GRAFANA_ADMIN_PASSWORD}\nvolumes:\n  grafana_data:`,
    defaultEnv: [
      { id: '17', key: 'GRAFANA_PORT', value: '3000', isEncrypted: false, scope: 'app', envType: 'all', updatedAt: '' },
      { id: '18', key: 'GRAFANA_ADMIN_PASSWORD', value: 'admin', isEncrypted: true, scope: 'app', envType: 'all', updatedAt: '' },
    ],
    ports: [{ container: 3000, host: 3000, description: 'Web UI端口' }],
    volumes: [{ container: '/var/lib/grafana', host: 'grafana_data', description: '配置和数据目录' }],
    installGuide: '默认管理员账号 admin，密码为设置的值。',
  },
];

export const mockInstalledApps: InstalledApp[] = [
  { id: 'i1', appId: 'mysql', name: 'MySQL-Prod', version: '8.0.35', hostId: 'prod-01', status: 'running', env: { MYSQL_PORT: '3306' }, ports: [{ container: 3306, host: 3306 }], createdAt: '2024-01-10' },
  { id: 'i2', appId: 'redis', name: 'Redis-Prod', version: '7.2.3', hostId: 'prod-01', status: 'running', env: { REDIS_PORT: '6379' }, ports: [{ container: 6379, host: 6379 }], createdAt: '2024-01-10' },
  { id: 'i3', appId: 'rabbitmq', name: 'RabbitMQ-Prod', version: '3.12.8', hostId: 'prod-02', status: 'running', env: { RABBITMQ_PORT: '5672', RABBITMQ_MGMT_PORT: '15672' }, ports: [{ container: 5672, host: 5672 }, { container: 15672, host: 15672 }], createdAt: '2024-01-15' },
];
