# Python 自动化学习手册

从零基础 Python 到三大自动化方向的学习笔记，循序渐进、边学边练。

## 学习路线

| 阶段 | 内容 | 目标 |
| --- | --- | --- |
| 1. Python 基础 | 变量、流程控制、函数、文件异常、面向对象 | 能独立写几十行的小脚本 |
| 2. Python 进阶 | 装饰器、生成器、深浅拷贝、正则、日志、并发 | 达到企业面试的 Python 深度 |
| 3. Python 自动化 | 文件批处理、Excel、定时任务、邮件 | 用 Python 解决日常重复工作 |
| 4. Web 自动化 | Selenium 元素定位、等待、Page Object | 让浏览器自己干活，自动测试网页 |
| 5. 接口自动化 | requests + pytest + 断言 + pytest 进阶 | 自动验证后端接口的正确性 |
| 6. APP 自动化 | Appium 环境、元素定位、手势操作 | 自动操作手机 App |
| 7. 测试必备技能 | HTTP 协议、MySQL、Jenkins CI/CD | 补齐企业落地所需的周边技能 |
| 8. 面试宝典 | 高频面试题汇总 | 面试前快速过一遍 |

## 环境准备（通用）

- **Python**：建议 3.10+，到 [python.org](https://www.python.org/downloads/) 下载安装，安装时勾选 *Add Python to PATH*
- **验证安装**：命令行输入 `python --version` 能显示版本号即可
- **包管理**：`pip install 库名` 安装第三方库，例如 `pip install selenium requests pytest`

```bash
# 检查环境
python --version
pip --version

# 安装本手册涉及的主要库
pip install selenium requests pytest openpyxl
```

## 使用建议

左侧目录按学习顺序排列，每一页都配有可直接运行的示例代码。建议新建一个练习文件夹，把示例代码复制下来亲自跑一遍 —— 和学 Linux 命令一样，熟能生巧。

::: tip 配套练习
如果同时也在学 Linux 命令，可以配合 [Linux 在线练习终端](https://9527willyear.github.io/linux-terminal/) 使用。
:::
