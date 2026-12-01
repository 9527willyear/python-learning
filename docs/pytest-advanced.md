# pytest 深入进阶

> 前面学了 pytest 基础（参数化、fixture）。这一章讲企业框架里的高级用法：fixture 进阶、conftest、插件生态。这些是面试"你用过 pytest 吗"问题的加分项。

## 1. fixture 的完整生命周期

fixture 不只是"前置准备"，它有完整的生命周期概念：

```python
import pytest

@pytest.fixture
def db():
    # 1. 前置（setup）：测试前执行
    conn = connect_db()
    print("数据库已连接")
    
    yield conn          # yield 之前是 setup，之后是 teardown
    
    # 2. 后置（teardown）：测试后执行（无论测试是否失败都执行）
    conn.close()
    print("数据库已关闭")

def test_query(db):
    assert db is not None
    # 测试结束后自动执行 teardown
```

**yield 的精髓**：把 setup 和 teardown 写在一起，比传统的两个函数更直观。

## 2. fixture 的四种作用域

控制 fixture 执行几次、什么时候执行：

```python
@pytest.fixture(scope="function")    # 默认：每个测试函数执行一次
@pytest.fixture(scope="class")       # 整个测试类执行一次
@pytest.fixture(scope="module")      # 整个文件执行一次
@pytest.fixture(scope="session")     # 整个测试会话执行一次（所有用例共享）
```

**实战场景**：

```python
# 登录一次，所有用例共享（session 级，省时）
@pytest.fixture(scope="session")
def login():
    token = do_login()
    return token

# 每个用例独立浏览器（function 级，互不影响）
@pytest.fixture(scope="function")
def driver():
    d = webdriver.Chrome()
    yield d
    d.quit()
```

> **怎么选**：耗资源的（登录、浏览器）用 session/module 级复用；需要独立状态的（页面跳转）用 function 级隔离。

## 3. conftest.py：fixture 的"共享文件夹"

fixture 写在哪？放 `conftest.py` 里，同目录下所有测试文件都能用：

```
tests/
├── conftest.py          # 共享 fixture 放这里
├── test_login.py        # 可以用 conftest 里的 fixture
├── test_api.py          # 也可以用
└── test_web.py          # 也可以用
```

```python
# tests/conftest.py
import pytest

@pytest.fixture
def base_url():
    return "https://api.example.com"

# tests/test_api.py
def test_api(base_url):    # 直接用，不用 import
    assert base_url.startswith("https")
```

> **conftest 的特点**：pytest 自动加载，不用 import；可以按目录分层（tests/web/conftest.py 只对 web 生效）。

## 4. fixture 之间的依赖：链式组装

fixture 可以依赖其他 fixture，形成链：

```python
import pytest

@pytest.fixture
def base_url():
    return "https://api.example.com"

@pytest.fixture
def session(base_url):        # 依赖 base_url
    return create_session(base_url)

@pytest.fixture
def logged_session(session):  # 依赖 session
    login(session)
    return session

def test_api(logged_session):    # 自动按依赖链初始化
    assert logged_session.get("/profile").status_code == 200
```

> **这就是"组装"**：把复杂初始化拆成小 fixture，按需组合。

## 5. 常用插件生态

pytest 的强大在于插件，常用的：

```bash
pip install pytest-html          # HTML 报告
pip install pytest-rerunfailures # 失败重跑（处理偶发失败）
pip install pytest-xdist         # 并行执行（加速）
pip install pytest-ordering      # 控制执行顺序
pip install allure-pytest        # Allure 报告
```

### pytest-html：生成 HTML 报告

```bash
pytest --html=report.html --self-contained-html
```

### pytest-rerunfailures：失败自动重跑

```bash
pytest --reruns 3                # 失败重跑 3 次（对付偶发失败）
```

```python
import pytest

@pytest.mark.flaky(reruns=3)     # 指定单个用例重跑
def test_unstable():
    assert random_test()
```

### pytest-xdist：并行执行加速

```bash
pip install pytest-xdist
pytest -n 4                       # 4 个 worker 并行跑
```

100 条用例串行要 10 分钟，并行 4 个 worker 只要 2-3 分钟。

### pytest-ordering：控制执行顺序

```python
import pytest

@pytest.mark.run(order=1)
def test_login():
    pass

@pytest.mark.run(order=2)
def test_profile():
    pass
```

> **一般不建议控制顺序**，用例应该独立。但有些场景（先创建后查询）没办法，用 ordering 控制。

## 6. 标记（mark）：给用例打标签

```python
import pytest

@pytest.mark.smoke        # 冒烟测试（快速验证核心功能）
def test_login():
    pass

@pytest.mark.slow         # 慢速测试
def test_report():
    pass

@pytest.mark.skip(reason="功能未完成")    # 跳过
def test_new_feature():
    pass

@pytest.mark.skipif(sys.platform == "win32", reason="Windows 不支持")    # 条件跳过
def test_linux_only():
    pass
```

运行时按标记筛选：

```bash
pytest -m smoke          # 只跑冒烟测试
pytest -m "not slow"     # 跳过慢速测试
```

> **冒烟测试**：每次提交代码后快速跑一遍核心功能（5-10 分钟），确认没引入大问题。企业常用策略。

## 7. 钩子函数：pytest 的"扩展点"

在 `conftest.py` 里写钩子，自定义 pytest 行为：

```python
# conftest.py
def pytest_collection_modifyitems(items):
    """收集完用例后调用，可以修改/排序/过滤"""
    print(f"共收集到 {len(items)} 条用例")

def pytest_runtest_makereport(item, call):
    """每个测试执行后调用，可以记录结果"""
    if call.when == "call":
        if call.excinfo:
            print(f"{item.name} 失败")
        else:
            print(f"{item.name} 通过")
```

> 钩子函数面试会问"你用过 pytest 的钩子吗"，知道 `pytest_collection_modifyitems` 和 `pytest_runtest_makereport` 就够回答了。

## 8. 企业级框架示例：完整结构

```
project/
├── config/
│   └── config.yaml              # 配置（环境地址、账号）
├── data/
│   └── test_data.yaml           # 测试数据
├── common/
│   ├── __init__.py
│   ├── api_client.py            # 封装请求
│   └── logger.py                # 日志
├── pages/                       # Web 页面对象（PO 模式）
├── tests/
│   ├── conftest.py              # 共享 fixture
│   ├── test_api/
│   │   └── test_user.py
│   └── test_web/
│       └── test_login.py
├── reports/                     # 报告输出
├── pytest.ini                   # pytest 配置
└── requirements.txt             # 依赖清单
```

```ini
# pytest.ini
[pytest]
testpaths = tests
python_files = test_*.py
python_functions = test_*
addopts = 
    -v
    --html=reports/report.html
    --alluredir=reports/allure
markers =
    smoke: 冒烟测试
    slow: 慢速测试
```

## 9. 面试高频问答

**Q：fixture 的 scope 有哪些？**

function（默认，每个函数）、class（每个类）、module（每个文件）、session（整个会话）。

**Q：conftest.py 是什么？**

pytest 自动加载的配置文件，用于共享 fixture 和钩子函数，同目录下的测试文件都能用。

**Q：怎么处理偶发失败的用例？**

用 `pytest-rerunfailures` 插件，失败后自动重跑；或者用 `@pytest.mark.flaky(reruns=n)` 标记。

**Q：怎么并行执行测试？**

用 `pytest-xdist` 插件，`pytest -n 4` 用 4 个 worker 并行。

**Q：冒烟测试怎么做？**

用 `@pytest.mark.smoke` 标记核心用例，`pytest -m smoke` 只跑冒烟测试。

## 10. 练习题

**练习 1**：写一个 session 级的 fixture `login_token`，所有用例共享登录 token。

<details><summary>参考答案</summary>

```python
import pytest
import requests

@pytest.fixture(scope="session")
def login_token():
    resp = requests.post("https://api.example.com/login",
                        json={"username": "test", "password": "123456"})
    return resp.json()["token"]

def test_api1(login_token):
    assert login_token is not None

def test_api2(login_token):
    # 和 test_api1 共享同一个 token，不会重复登录
    assert login_token is not None
```

</details>

**练习 2**：用 `pytest.mark` 标记用例为 smoke，然后只运行 smoke 用例。

<details><summary>参考答案</summary>

```python
import pytest

@pytest.mark.smoke
def test_core_feature():
    assert True

@pytest.mark.slow
def test_full_report():
    pass

# 运行：pytest -m smoke -v
# 只会执行 test_core_feature
```

</details>

**练习 3**：写一个 fixture 依赖链：config → session → logged_session。

<details><summary>参考答案</summary>

```python
import pytest
import requests

@pytest.fixture
def config():
    return {"base_url": "https://api.example.com"}

@pytest.fixture
def session(config):
    s = requests.Session()
    s.base_url = config["base_url"]
    return s

@pytest.fixture
def logged_session(session):
    resp = session.post(session.base_url + "/login",
                       json={"username": "test", "password": "123456"})
    session.headers.update({"Authorization": f"Bearer {resp.json()['token']}"})
    return session

def test_profile(logged_session):
    resp = logged_session.get(logged_session.base_url + "/profile")
    assert resp.status_code == 200
```

</details>

## 小结

- fixture 生命周期：setup → yield → teardown；scope 控制执行时机
- conftest.py 共享 fixture，不用 import，可以分层
- fixture 可以依赖其他 fixture，形成链式组装
- 常用插件：pytest-html（报告）、rerunfailures（重跑）、xdist（并行）、ordering（顺序）
- mark 标记用例（smoke/slow），`-m` 筛选执行
- 钩子函数自定义 pytest 行为（收集、报告）
