# Page Object 与 pytest 框架

单个脚本能跑只是第一步。用例一多就会遇到：代码重复、元素定位散落各处、页面改一下要改十处。**Page Object（PO）模式**就是解决这个问题的经典设计。

## PO 核心思想

把"页面"和"测试"分开：
- **页面对象层**：每个页面一个类，封装这个页面的元素定位和操作
- **测试用例层**：只描述业务步骤，不关心元素怎么找

页面改版时，只改页面对象，几十条用例不用动。

## 目录结构示例

```
project/
├── pages/                  # 页面对象
│   ├── base_page.py
│   ├── login_page.py
│   └── home_page.py
├── tests/                  # 测试用例
│   └── test_login.py
├── conftest.py             # pytest 配置（共享 driver）
└── pytest.ini              # pytest 配置文件
```

## pages/base_page.py：公共方法

```python
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

class BasePage:
    def __init__(self, driver):
        self.driver = driver
        self.wait = WebDriverWait(driver, 10)

    def find(self, locator):
        return self.wait.until(EC.visibility_of_element_located(locator))

    def click(self, locator):
        self.wait.until(EC.element_to_be_clickable(locator)).click()

    def input(self, locator, text):
        el = self.find(locator)
        el.clear()
        el.send_keys(text)
```

## pages/login_page.py：登录页对象

```python
from selenium.webdriver.common.by import By
from .base_page import BasePage

class LoginPage(BasePage):
    URL = "https://example.com/login"
    USER_INPUT = (By.ID, "username")
    PWD_INPUT = (By.ID, "password")
    LOGIN_BTN = (By.ID, "login-btn")

    def open(self):
        self.driver.get(self.URL)

    def login(self, username, password):
        self.input(self.USER_INPUT, username)
        self.input(self.PWD_INPUT, password)
        self.click(self.LOGIN_BTN)
```

## conftest.py：共享浏览器

```python
import pytest
from selenium import webdriver

@pytest.fixture
def driver():
    d = webdriver.Chrome()
    d.implicitly_wait(10)
    yield d            # 测试用这个 driver
    d.quit()           # 测试结束后关闭
```

## tests/test_login.py：用例

```python
from pages.login_page import LoginPage

def test_login_success(driver):
    page = LoginPage(driver)
    page.open()
    page.login("testuser", "123456")
    assert "首页" in driver.title

def test_login_wrong_password(driver):
    page = LoginPage(driver)
    page.open()
    page.login("testuser", "wrong_password")
    assert "密码错误" in driver.page_source
```

## 运行与报告

```bash
pip install pytest

pytest                          # 运行所有用例
pytest tests/test_login.py      # 运行指定文件
pytest -v                       # 显示详细过程
pytest -k "login"               # 按关键字筛选

# HTML 报告
pip install pytest-html
pytest --html=report.html
```

## pytest.ini 示例

```ini
[pytest]
testpaths = tests
python_files = test_*.py
addopts = -v --html=report.html
```

::: tip 学习建议
先写 3 个直连脚本练熟定位与等待，再引入 PO 重构它们。亲手体验一次"页面改了只需改一页对象"，你就明白 PO 的价值了。
:::
