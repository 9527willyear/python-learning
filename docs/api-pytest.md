# pytest 接口测试框架

单条断言脚本只是开始。框架化的目标：**用例可批量执行、数据与逻辑分离、失败有报告**。

## pytest 基本用法回顾

```python
# test_demo.py —— 文件名以 test_ 开头，函数以 test_ 开头
import requests

def test_status():
    assert requests.get("https://httpbin.org/status/200").status_code == 200

def test_not_found():
    assert requests.get("https://httpbin.org/status/404").status_code == 404
```

```bash
pytest -v                     # 运行并显示每条用例结果
```

## 参数化：一份代码跑多组数据

`@pytest.mark.parametrize` 是接口测试最常用的功能，避免复制粘贴：

```python
import pytest
import requests

@pytest.mark.parametrize("status_code", [200, 201, 404])
def test_status_codes(status_code):
    resp = requests.get(f"https://httpbin.org/status/{status_code}")
    assert resp.status_code == status_code

# 多参数组合（登录场景：账号×密码×期望结果）
@pytest.mark.parametrize("user,pwd,expect", [
    ("admin", "123456", "success"),
    ("admin", "wrong", "fail"),
    ("", "123456", "fail"),
])
def test_login(user, pwd, expect):
    resp = requests.post("https://api.example.com/login",
                         json={"username": user, "password": pwd})
    assert resp.json()["result"] == expect
```

## fixture：用例的前置准备

比如所有用例都依赖登录后的 session，用 fixture 统一准备：

```python
import pytest
import requests

@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    resp = s.post("https://api.example.com/login",
                  json={"username": "test", "password": "123456"})
    s.headers.update({"Authorization": f"Bearer {resp.json()['token']}"})
    yield s            # 用例执行
    s.close()          # 收尾清理

def test_profile(session):
    assert session.get("https://api.example.com/profile").status_code == 200

def test_orders(session):
    assert session.get("https://api.example.com/orders").status_code == 200
```

`scope="module"` 表示整个文件只执行一次登录，所有用例共享，大幅提速。

## 框架目录结构

```
api_autotest/
├── common/                 # 公共方法（封装请求）
│   └── api_client.py
├── config/                 # 配置（环境地址、账号）
│   └── config.yaml
├── data/                   # 测试数据
│   └── login_cases.yaml
├── tests/                  # 用例
│   └── test_login.py
├── reports/                # 报告输出目录
└── pytest.ini
```

## common/api_client.py：统一封装

```python
import requests

class ApiClient:
    def __init__(self, base_url):
        self.session = requests.Session()
        self.base_url = base_url
        self.token = None

    def login(self, username, password):
        resp = self.session.post(self.base_url + "/login",
                                 json={"username": username, "password": password})
        data = resp.json()
        self.token = data["token"]
        self.session.headers.update({"Authorization": f"Bearer {self.token}"})
        return data

    def get(self, path, **kwargs):
        return self.session.get(self.base_url + path, timeout=10, **kwargs)

    def post(self, path, **kwargs):
        return self.session.post(self.base_url + path, timeout=10, **kwargs)
```

## Allure 报告（比 pytest-html 更专业）

```bash
pip install allure-pytest
# 另外需要安装 Allure 命令行工具（官网下载，配 PATH）

pytest --alluredir=reports/allure
allure serve reports/allure     # 本地打开报告
```

## 持续学习方向

框架熟练后可以继续深入：
- **数据驱动**：用 YAML/Excel 管理用例数据，代码零改动增删用例
- **多环境切换**：config.yaml 管理 dev/test/prod 三套地址
- **Jenkins 集成**：每天定时自动跑接口测试并邮件通知结果

::: tip 练习建议
用 httpbin.org 练手：写 5 条参数化用例覆盖 GET/POST/状态码，再加一个 session fixture，最后用 pytest-html 出一份报告。走完这个流程，接口自动化的主干就通了。
:::
