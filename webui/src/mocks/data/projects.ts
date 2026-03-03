import type { Project } from '@/types';

export const mockProjects: Project[] = [
  {
    id: '1',
    name: '电商平台',
    description: '包含订单、支付、商品等完整电商服务链',
    techStack: ['Java', 'Vue3', 'MySQL', 'Redis'],
    status: 'running',
    version: 'v2.3.1',
    hosts: [
      { hostId: '1', role: 'build', assignedAt: '2024-01-01' },
      { hostId: '2', role: 'deploy', assignedAt: '2024-01-01' },
      { hostId: '4', role: 'nginx', assignedAt: '2024-01-01' },
      { hostId: '5', role: 'general', assignedAt: '2024-01-05' },
    ],
    lastDeploy: '2小时前',
    repositories: [
      {
        id: 'r1', projectId: '1', name: 'order-api', gitUrl: 'git@github.com:company/order-api.git', type: 'backend', branch: 'main', dockerfile: 'Dockerfile', outputPath: 'target/order-api.jar',
        buildConfig: { buildCommand: 'mvn clean package -DskipTests', dockerfile: 'Dockerfile', outputPath: 'target/order-api.jar', imageName: 'order-api', imageTag: 'git-hash' },
        deployConfig: { healthCheckUrl: '/actuator/health', healthCheckTimeout: 30, deployStrategy: 'rolling', port: 8080 },
        lastBuildStatus: 'success', lastBuildAt: '2024-01-10 14:30', lastBuildVersion: 'v2.3.1-abc1234',
      },
      {
        id: 'r2', projectId: '1', name: 'payment-api', gitUrl: 'git@github.com:company/payment-api.git', type: 'backend', branch: 'main', dockerfile: 'Dockerfile', outputPath: 'target/payment-api.jar',
        buildConfig: { buildCommand: 'mvn clean package -DskipTests', dockerfile: 'Dockerfile', outputPath: 'target/payment-api.jar', imageName: 'payment-api', imageTag: 'git-hash' },
        deployConfig: { healthCheckUrl: '/actuator/health', healthCheckTimeout: 30, deployStrategy: 'rolling', port: 8081 },
        lastBuildStatus: 'success', lastBuildAt: '2024-01-10 14:25', lastBuildVersion: 'v2.3.1-def5678',
      },
      {
        id: 'r3', projectId: '1', name: 'product-api', gitUrl: 'git@github.com:company/product-api.git', type: 'backend', branch: 'main', dockerfile: 'Dockerfile', outputPath: 'target/product-api.jar',
        buildConfig: { buildCommand: 'gradle build -x test', dockerfile: 'docker/Dockerfile.prod', buildArgs: '--build-arg ENV=test', outputPath: 'build/libs/product-api.jar', imageName: 'product-api', imageTag: 'version' },
        deployConfig: { healthCheckUrl: '/actuator/health', healthCheckTimeout: 30, deployStrategy: 'blue_green', port: 8082 },
        lastBuildStatus: 'failed', lastBuildAt: '2024-01-10 14:20', lastBuildVersion: 'v2.3.0',
      },
      {
        id: 'r4', projectId: '1', name: 'admin-web', gitUrl: 'git@github.com:company/admin-web.git', type: 'frontend', branch: 'main', buildScript: 'npm run build', outputPath: 'dist',
        buildConfig: { buildCommand: 'npm run build', outputPath: 'dist', imageName: 'admin-web', imageTag: 'latest', testCommand: 'npm run test', testFramework: 'jest' },
        deployConfig: { deployStrategy: 'recreate', port: 80 },
        lastBuildStatus: 'building', lastBuildAt: '2024-01-10 15:00',
      },
      {
        id: 'r5', projectId: '1', name: 'mall-web', gitUrl: 'git@github.com:company/mall-web.git', type: 'frontend', branch: 'main', buildScript: 'npm run build', outputPath: 'dist',
        buildConfig: { buildCommand: 'npm run build', outputPath: 'dist', imageName: 'mall-web', imageTag: 'latest', testCommand: 'npx playwright test', testFramework: 'playwright' },
        deployConfig: { deployStrategy: 'recreate', port: 80 },
        lastBuildStatus: 'never',
      },
      { id: 'r6', projectId: '1', name: 'nginx-config', gitUrl: 'git@github.com:company/nginx-config.git', type: 'config', branch: 'main' },
    ],
  },
  {
    id: '2',
    name: '用户中心',
    description: '统一用户认证与权限管理服务',
    techStack: ['Go', 'gRPC', 'PostgreSQL', 'Redis'],
    status: 'running',
    version: 'v1.5.0',
    hosts: [
      { hostId: '3', role: 'deploy', assignedAt: '2024-01-02' },
      { hostId: '5', role: 'build', assignedAt: '2024-01-02' },
    ],
    lastDeploy: '1天前',
    repositories: [
      {
        id: 'r7', projectId: '2', name: 'user-service', gitUrl: 'git@github.com:company/user-service.git', type: 'backend', branch: 'main', dockerfile: 'Dockerfile', outputPath: 'bin/user-service',
        buildConfig: { buildCommand: 'go build -o bin/user-service ./cmd/server', dockerfile: 'Dockerfile', outputPath: 'bin/user-service', imageName: 'user-service', imageTag: 'git-hash' },
        deployConfig: { healthCheckUrl: '/health', healthCheckTimeout: 15, deployStrategy: 'rolling', port: 8090 },
        lastBuildStatus: 'success', lastBuildAt: '2024-01-09 10:00', lastBuildVersion: 'v1.5.0-aaa1111',
      },
      {
        id: 'r8', projectId: '2', name: 'auth-service', gitUrl: 'git@github.com:company/auth-service.git', type: 'backend', branch: 'main', dockerfile: 'Dockerfile', outputPath: 'bin/auth-service',
        buildConfig: { buildCommand: 'go build -o bin/auth-service ./cmd/auth', dockerfile: 'Dockerfile', outputPath: 'bin/auth-service', imageName: 'auth-service', imageTag: 'git-hash' },
        deployConfig: { healthCheckUrl: '/health', healthCheckTimeout: 15, deployStrategy: 'rolling', port: 8091 },
        lastBuildStatus: 'success', lastBuildAt: '2024-01-09 10:05', lastBuildVersion: 'v1.5.0-bbb2222',
      },
      {
        id: 'r9', projectId: '2', name: 'sso-web', gitUrl: 'git@github.com:company/sso-web.git', type: 'frontend', branch: 'main', buildScript: 'npm run build', outputPath: 'dist',
        buildConfig: { buildCommand: 'npm run build', outputPath: 'dist', imageName: 'sso-web', imageTag: 'latest' },
        deployConfig: { deployStrategy: 'recreate', port: 80 },
        lastBuildStatus: 'success', lastBuildAt: '2024-01-09 10:10', lastBuildVersion: 'v1.5.0',
      },
    ],
  },
  {
    id: '3',
    name: '数据分析平台',
    description: '大数据分析与报表系统',
    techStack: ['Python', 'Vue3', 'ClickHouse', 'Kafka'],
    status: 'pending',
    version: 'v1.0.0-beta',
    hosts: [
      { hostId: '5', role: 'general', assignedAt: '2024-01-03' },
    ],
    lastDeploy: '3小时前',
    repositories: [
      {
        id: 'r10', projectId: '3', name: 'data-collector', gitUrl: 'git@github.com:company/data-collector.git', type: 'backend', branch: 'develop', dockerfile: 'Dockerfile',
        buildConfig: { buildCommand: 'pip install -r requirements.txt && python setup.py build', dockerfile: 'Dockerfile', imageName: 'data-collector', imageTag: 'latest', testCommand: 'pytest', testFramework: 'pytest' },
        deployConfig: { healthCheckUrl: '/health', healthCheckTimeout: 20, deployStrategy: 'recreate', port: 5000 },
        lastBuildStatus: 'never',
      },
      {
        id: 'r11', projectId: '3', name: 'data-analyzer', gitUrl: 'git@github.com:company/data-analyzer.git', type: 'backend', branch: 'develop', dockerfile: 'Dockerfile',
        buildConfig: { buildCommand: 'pip install -r requirements.txt && python setup.py build', dockerfile: 'Dockerfile', imageName: 'data-analyzer', imageTag: 'latest' },
        deployConfig: { healthCheckUrl: '/health', healthCheckTimeout: 20, deployStrategy: 'recreate', port: 5001 },
        lastBuildStatus: 'never',
      },
      {
        id: 'r12', projectId: '3', name: 'report-web', gitUrl: 'git@github.com:company/report-web.git', type: 'frontend', branch: 'develop', buildScript: 'npm run build', outputPath: 'dist',
        buildConfig: { buildCommand: 'npm run build', outputPath: 'dist', imageName: 'report-web', imageTag: 'latest' },
        deployConfig: { deployStrategy: 'recreate', port: 80 },
        lastBuildStatus: 'never',
      },
    ],
  },
];
