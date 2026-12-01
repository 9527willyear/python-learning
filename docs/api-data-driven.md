# 接口数据驱动实战（YAML）

> 框架落地的关键一步：把测试用例写在 YAML 文件里，代码零改动增删用例。面试"你的框架怎么做的"必讲这个。

## 1. 为什么要数据驱动：先看问题

假设要测 100 个接口，不用数据驱动的写法（灾难现场）：

```python
def test_user_login():
    resp = requests.post("/login", json={"user": "a", "pwd": "123"})
    assert resp.status_code == 200

def test_user_login_wrong_pwd():
    resp = requests.post("/login", json={"user": "a", "pwd": "wrong"})
    assert resp.status_code == 401

def test_get_profile():
    resp = requests.get("/profile")
    assert resp.status_code == 200

# ... 还有 97 个类似的函数，全是复制粘贴改参数
```

**问题**：
- 每个接口写一个函数，100 个接口就是 100 个函数，代码膨胀
- 新增接口要改代码，非技术人员（产品、运营）没法加用例
- 用例数据散落在代码里，无法统一管理

**数据驱动的解决思路**：用例写在 YAML 文件里，代码只写一份"读取并执行"的引擎。加用例 = 加 YAML，代码不用动。

## 2. YAML：比 JSON 更适合写用例

YAML 是一种"人能看懂的配置文件格式"，比 JSON 简洁、支持注释：

```yaml
# test_cases.yaml
- name: 登录成功
  request:
    method: POST
    url: /login
    json:
      username: test
      password: "123456"
  validate:
    status_code: 200
    json:
      code: 200

- name: 登录失败-密码错误
  request:
    method: POST
    url: /login
    json:
      username: test
      password: wrong_password
  validate:
    status_code: 401

- name: 查询用户信息
  request:
    method: GET
    url: /profile
  validate:
    status_code: 200
```

> **优势**：非技术人员也能加用例；支持注释；比 JSON 少引号、少括号，更易读。

安装 PyYAML：

```bash
pip install pyyaml
```

## 3. 数据驱动的核心：读取 YAML 并执行

```python
import yaml
import requests
import pytest

def load_cases(file_path):
    """读取 YAML 用例"""
    with open(file_path, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

@pytest.mark.parametrize("case", load_cases("test_cases.yaml"))
def test_api(case, session):
    """通用测试引擎：从 YAML 读用例并执行"""
    # 1. 组装请求
    req = case["request"]
    resp = session.request(
        method=req["method"],
        url=session.base_url + req["url"],
        **{k: v for k, v in req.items() if k not in ["method", "url"]}
    )
    
    # 2. 断言
    validate = case["validate"]
    assert resp.status_code == validate["status_code"], \
        f"{case['name']} 失败：期望 {validate['status_code']}，实际 {resp.status_code}"
    
    # 3. 断言响应体（如果 YAML 里写了）
    if "json" in validate:
        resp_json = resp.json()
        for key, expected_value in validate["json"].items():
            assert resp_json.get(key) == expected_value, \
                f"{case['name']} 失败：字段 {key} 期望 {expected_value}，实际 {resp_json.get(key)}"
```

**关键逻辑**：
- `load_cases` 读取 YAML 返回用例列表
- `@pytest.mark.parametrize` 把每个用例作为参数传入
- 统一的"请求 → 断言"引擎，不写死具体接口

## 4. 完整框架结构：数据与代码分离

```
api_autotest/
├── data/
│   ├── login_cases.yaml         # 登录接口用例
│   ├── user_cases.yaml          # 用户接口用例
│   └── order_cases.yaml         # 订单接口用例
├── common/
│   ├── api_client.py            # 封装请求
│   └── yaml_loader.py           # 读取 YAML
├── tests/
│   ├── conftest.py
│   ├── test_login.py            # 调用引擎跑 login_cases.yaml
│   ├── test_user.py
│   └── test_order.py
└── pytest.ini
```

**好处**：
- 产品/运营可以在 `data/` 里加 YAML 用例，不用懂代码
- 新增接口只需加 YAML 文件和对应的 test_xxx.py（几行调用引擎的代码）
- 用例统一管理，方便统计覆盖率

## 5. 实战：完整的 YAML 用例示例

### data/login_cases.yaml

```yaml
- name: 登录成功-正确账号密码
  request:
    method: POST
    url: /login
    json:
      username: admin
      password: "123456"
  validate:
    status_code: 200
    json:
      code: 200
      message: success

- name: 登录失败-密码错误
  request:
    method: POST
    url: /login
    json:
      username: admin
      password: wrong_password
  validate:
    status_code: 401
    json:
      code: 401

- name: 登录失败-用户名为空
  request:
    method: POST
    url: /login
    json:
      username: ""
      password: "123456"
  validate:
    status_code: 400
```

### tests/test_login.py

```python
import pytest
import yaml

def load_cases(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

@pytest.mark.parametrize("case", load_cases("data/login_cases.yaml"))
def test_login(case, api_client):
    """数据驱动的登录接口测试"""
    req = case["request"]
    resp = api_client.request(
        method=req["method"],
        url=req["url"],
        json=req.get("json")
    )
    
    validate = case["validate"]
    assert resp.status_code == validate["status_code"]
    
    if "json" in validate:
        for key, value in validate["json"].items():
            assert resp.json().get(key) == value
```

## 6. 进阶：用例之间的依赖（接口链）

有些接口依赖前一个接口的数据（比如先创建用户，再查询用户详情）。YAML 里可以用变量占位符：

```yaml
- name: 创建用户
  request:
    method: POST
    url: /users
    json:
      name: 测试用户
  validate:
    status_code: 200
  extract:
    user_id: $.id          # 提取响应里的 id 存到变量

- name: 查询用户详情
  request:
    method: GET
    url: /users/${user_id}    # 使用变量
  validate:
    status_code: 200
```

引擎里实现变量替换逻辑：

```python
def replace_vars(text, context):
    """替换 ${var} 占位符"""
    for var_name, var_value in context.items():
        text = text.replace(f"${{{var_name}}}", str(var_value))
    return text
```

> **进阶功能**：完整的接口框架还会支持：变量提取、接口依赖、前置/后置钩子。面试提到这些能体现深度。

## 7. 面试高频问答

**Q：什么是数据驱动？**

把测试数据（用例）和测试代码分离，用例写在配置文件（YAML/Excel/JSON），代码只写一份执行引擎。好处：加用例不改代码，非技术人员也能加。

**Q：为什么用 YAML 不用 JSON？**

YAML 更简洁（少引号、少括号）、支持注释、可读性强，适合人写。JSON 更严格但啰嗦。

**Q：接口依赖怎么处理？**

前一个接口响应中提取数据存到变量（extract），后一个接口用 `${var}` 占位符引用。引擎里实现变量替换逻辑。

**Q：数据驱动和参数化的区别？**

`@pytest.mark.parametrize` 是数据驱动的一种实现（参数化），但数据写在代码里。真正的数据驱动是把数据放到外部文件（YAML），代码零改动。

**Q：你的框架怎么做数据驱动？**

用例写在 YAML 文件，按接口分文件管理；代码写一份通用引擎（读 YAML → 发请求 → 断言）；用 pytest 的 parametrize 把 YAML 用例作为参数传入。

## 8. 练习题

**练习 1**：写一个 YAML 文件，包含 3 条 GET 接口的测试用例。

<details><summary>参考答案</summary>

```yaml
- name: 查询用户列表
  request:
    method: GET
    url: /users
  validate:
    status_code: 200

- name: 查询用户详情
  request:
    method: GET
    url: /users/1
  validate:
    status_code: 200

- name: 查询不存在的用户
  request:
    method: GET
    url: /users/999
  validate:
    status_code: 404
```

</details>

**练习 2**：写一个函数 `run_test(case)`，从 YAML 读取一条用例并执行（简化版，不用 pytest）。

<details><summary>参考答案</summary>

```python
import requests
import yaml

def run_test(case):
    req = case["request"]
    resp = requests.request(
        method=req["method"],
        url="https://api.example.com" + req["url"],
        json=req.get("json")
    )
    
    validate = case["validate"]
    assert resp.status_code == validate["status_code"], \
        f"{case['name']} 失败"
    print(f"{case['name']} 通过")

with open("cases.yaml", "r", encoding="utf-8") as f:
    cases = yaml.safe_load(f)

for case in cases:
    run_test(case)
```

</details>

**练习 3（面试模拟）**：面试官问"如果让你设计一个接口测试框架，你怎么做"，怎么回答？

<details><summary>参考答案</summary>

"用数据驱动设计：用例写在 YAML，按接口分文件；代码写通用引擎（读 YAML → 发请求 → 断言）；支持接口依赖（extract 提取变量、${var} 引用）；用 pytest 的 parametrize 和 fixture 管理前置；用 Jenkins 定时执行、发报告。这样新增接口只需加 YAML，代码零改动。"

</details>

## 小结

- 数据驱动 = 用例数据（YAML）和代码分离，加用例不改代码
- YAML 比 JSON 简洁、支持注释，适合写用例
- 核心逻辑：`load_cases` 读 YAML → `parametrize` 参数化 → 通用引擎执行
- 接口依赖用 `extract` 提取变量、`${var}` 占位符引用
- 面试必讲：你的框架怎么做数据驱动（答案：YAML + 引擎 + parametrize）
