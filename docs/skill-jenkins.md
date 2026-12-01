# Jenkins 持续集成（CI/CD）

> 企业落地的标准动作：代码提交后自动跑测试、发报告。这一章学会 Jenkins 的核心概念和配置流程。

## 1. 什么是 CI/CD：自动化流水线

**CI（持续集成）**：代码提交后，自动编译、自动测试、自动报告。  
**CD（持续部署）**：测试通过后，自动部署到服务器。

传统流程（手动）：开发提交代码 → 手动拉代码 → 手动跑测试 → 手动部署。  
CI/CD 流程（自动）：开发提交代码 → Jenkins 自动拉代码 → 自动跑测试 → 自动发报告 → 自动部署。

> **类比**：CI/CD 就像工厂的流水线，代码提交后自动流转，不需要人工干预每个环节。

## 2. Jenkins 是什么：流水线的"总指挥"

Jenkins 是最流行的 CI/CD 工具，核心概念：

- **Job（任务）**：一个自动化流程（比如"拉代码 → 跑测试 → 发报告"）
- **Build（构建）**：Job 的一次执行
- **Trigger（触发器）**：什么时候自动执行（定时/代码提交/手动）
- **Pipeline（流水线）**：把多个步骤串联起来

## 3. 安装 Jenkins

```bash
# Docker 方式（最简单）
docker run -d -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  jenkins/jenkins:lts

# 打开浏览器访问 http://localhost:8080
# 初始密码在日志里：docker logs <容器ID>
```

首次访问按提示安装推荐插件、创建管理员账号。

## 4. 创建一个 Job：跑 Python 测试

### 步骤 1：创建 Freestyle Job

1. Jenkins 首页 → New Item → 输入名字 → 选 "Freestyle project"
2. **Source Code Management**：填 Git 仓库地址（你的测试代码仓库）
3. **Build Triggers**：什么时候自动执行
   - 定时：`H 9 * * *`（每天 9 点）
   - 代码提交：配置 Webhook（Git 仓库 → 推送到 Jenkins）
4. **Build → Execute shell**：执行测试命令

```bash
# 示例：拉代码后跑 pytest
pip install -r requirements.txt
pytest tests/ --html=report.html --self-contained-html
```

5. **Post-build Actions**：构建后做什么
   - Publish HTML reports：发布测试报告
   - Send Email：发邮件通知

### 步骤 2：保存并构建

保存后点 "Build Now" 手动触发，或在触发器配置的时间自动执行。

## 5. Pipeline：用代码定义流程（推荐）

Freestyle 适合简单任务，复杂流程用 Pipeline（Jenkinsfile）：

```groovy
pipeline {
    agent any
    
    stages {
        stage('拉代码') {
            steps {
                git 'https://github.com/your/repo.git'
            }
        }
        
        stage('安装依赖') {
            steps {
                sh 'pip install -r requirements.txt'
            }
        }
        
        stage('运行测试') {
            steps {
                sh 'pytest tests/ --html=report.html'
            }
        }
        
        stage('发布报告') {
            steps {
                publishHTML(target: [
                    reportDir: '.',
                    reportFiles: 'report.html',
                    reportName: 'Test Report'
                ])
            }
        }
    }
    
    post {
        always {
            emailext(
                subject: "测试结果: ${currentBuild.result}",
                body: "查看报告: ${env.BUILD_URL}",
                to: "team@example.com"
            )
        }
    }
}
```

把 Jenkinsfile 提交到 Git 仓库，Jenkins 读取它自动执行。

## 6. 实战：Python 自动化测试的 Jenkins 配置

```groovy
pipeline {
    agent any
    
    stages {
        stage('Setup') {
            steps {
                sh '''
                    python -m venv venv
                    . venv/bin/activate
                    pip install -r requirements.txt
                '''
            }
        }
        
        stage('Test') {
            steps {
                sh '''
                    . venv/bin/activate
                    pytest tests/ -v --html=reports/report.html --self-contained-html
                '''
            }
        }
    }
    
    post {
        always {
            publishHTML(target: [
                reportDir: 'reports',
                reportFiles: 'report.html',
                reportName: 'Test Report',
                keepAll: true
            ])
            
            emailext(
                subject: "Build ${currentBuild.result}: ${env.JOB_NAME}",
                body: """
                    构建状态: ${currentBuild.result}
                    查看详情: ${env.BUILD_URL}
                """,
                to: "test-team@example.com"
            )
        }
    }
}
```

**关键点**：
- 用 venv 隔离环境，不影响 Jenkins 服务器全局环境
- 测试报告用 publishHTML 插件发布，在 Jenkins 里直接看
- emailext 插件发邮件通知结果

## 7. 触发方式：什么时候自动执行

### 定时触发（Cron 语法）

```groovy
triggers {
    cron('H 9 * * *')        // 每天 9 点
    cron('H 9,18 * * *')     // 每天 9 点和 18 点
    cron('H */4 * * *')      // 每 4 小时
}
```

### 代码提交触发（Webhook）

在 Git 仓库设置 Webhook，推送代码时通知 Jenkins：

```
GitHub 仓库 → Settings → Webhooks → Add webhook
Payload URL: http://jenkins-server:8080/github-webhook/
```

Jenkins 安装 "GitHub Integration" 插件，自动监听推送事件。

## 8. 企业最佳实践

### 分层策略

```
提交代码 → 冒烟测试（5分钟，快速验证）
         ↓ 通过
       定时全量测试（晚上跑，2小时）
         ↓ 通过
       每周发布前 → 全量回归测试
```

**冒烟测试**：只跑核心用例（用 `@pytest.mark.smoke` 标记），快速发现问题。  
**全量测试**：跑所有用例，晚上定时执行，不影响白天工作。

### 环境隔离

```groovy
pipeline {
    agent any
    
    parameters {
        choice(
            name: 'ENV',
            choices: ['dev', 'test', 'prod'],
            description: '测试环境'
        )
    }
    
    stages {
        stage('Test') {
            steps {
                sh "pytest tests/ --env=${params.ENV}"
            }
        }
    }
}
```

手动选择环境跑测试，不同环境用不同配置。

## 9. 面试高频问答

**Q：什么是 CI/CD？**

CI 持续集成：代码提交后自动测试；CD 持续部署：测试通过后自动部署。

**Q：Jenkins 怎么用？**

创建 Job → 配置 Git 仓库 → 配置触发方式（定时/Webhook）→ 编写构建脚本（pytest）→ 发布报告/发邮件。

**Q：Pipeline 和 Freestyle 的区别？**

Freestyle 用网页表单配置，简单但不灵活；Pipeline 用 Jenkinsfile 代码定义，版本控制、可复用、更灵活。

**Q：怎么做冒烟测试？**

pytest 用 `@pytest.mark.smoke` 标记核心用例，Jenkins 配两个 Job：提交触发冒烟测试，定时跑全量测试。

## 10. 练习题

**练习 1**：写一个 Jenkinsfile，实现拉代码 → 安装依赖 → 跑测试 → 发布 HTML 报告。

<details><summary>参考答案</summary>

见第 6 节的完整示例。

</details>

**练习 2**：配置定时触发，每天早上 9 点和晚上 6 点各跑一次测试。

<details><summary>参考答案</summary>

```groovy
triggers {
    cron('H 9,18 * * *')
}
```

</details>

**练习 3（面试模拟）**：如果测试失败了，怎么自动通知开发？

<details><summary>参考答案</summary>

在 Jenkinsfile 的 post 块里配置邮件通知：

```groovy
post {
    failure {
        emailext(
            subject: "❌ 测试失败: ${env.JOB_NAME}",
            body: "查看详情: ${env.BUILD_URL}",
            to: "dev-team@example.com"
        )
    }
}
```

</details>

## 小结

- CI/CD = 自动化流水线：代码提交 → 自动测试 → 自动报告 → 自动部署
- Jenkins 是总指挥：Job 定义流程，Pipeline 用代码描述
- 触发方式：定时（cron）、代码提交（Webhook）、手动
- 企业实践：冒烟测试快速验证，全量测试定时跑
- 面试高频：CI/CD 概念、Jenkins 配置、Pipeline vs Freestyle
