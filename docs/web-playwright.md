# Playwright：新一代 Web 自动化

> Selenium 是老大，Playwright 是新王。这两年面试高频问题："用过 Playwright 吗？和 Selenium 有什么区别？"这一章让你两者都会。

## 1. Playwright 是什么：微软出品的"后浪"

Playwright 是微软开源的浏览器自动化工具，2019 年发布，设计目标是解决 Selenium 的痛点：

| 对比点 | Selenium | Playwright |
| --- | --- | --- |
| 发布时间 | 2004 | 2019 |
| 浏览器支持 | Chrome/Firefox/Edge/Safari | Chromium/Firefox/WebKit（三合一） |
| 驱动管理 | 需要 WebDriver | 自带浏览器，不用单独装驱动 |
| 等待机制 | 手动写显式等待 | **自动等待**（元素可操作才执行） |
| API 风格 | 同步（也可以异步） | 同步/异步都支持 |
| 速度 | 较慢（HTTP 协议通信） | 较快（WebSocket 直连浏览器） |
| 拦截请求 | 不支持（需要第三方库） | **原生支持**（mock 接口响应） |
| 面试热度 | 老牌必考 | 新兴加分项 |

> **面试高频**：Selenium 和 Playwright 最大的区别是**等待机制**。Playwright 自带自动等待，不需要写 WebDriverWait，代码更简洁，不容易出现"元素找不到"的报错。

## 2. 安装与第一个脚本

```bash
pip install playwright
playwright install chromium       # 下载浏览器（Playwright 自带的，不用另外装驱动）
```

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)    # 启动浏览器（有界面）
    page = browser.new_page()
    
    page.goto("https://www.baidu.com")             # 打开网页
    page.fill("#kw", "Playwright")                 # 输入（自动等待元素可操作）
    page.click("#su")                              # 点击（自动等待）
    
    print(page.title())                            # 页面标题
    browser.close()
```

**注意**：没有 WebDriver、没有 WebDriverWait、没有 implicitly_wait —— Playwright 全帮你处理了。这就是"自动等待"的威力。

## 3. Playwright 的核心概念

### 三个核心对象

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()      # 1. Browser：浏览器实例
    context = browser.new_context()    # 2. Context：独立的"用户会话"（隔离 Cookie）
    page = context.new_page()          # 3. Page：一个标签页
    
    page.goto("https://example.com")
    browser.close()
```

> **类比**：Browser 是"浏览器"，Context 是"一个用户的所有标签页"，Page 是"单个标签页"。Context 之间互相隔离，可以同时模拟多个用户。

### 自动等待机制（面试必讲）

Selenium 里你要写：

```python
wait = WebDriverWait(driver, 10)
wait.until(EC.element_to_be_clickable((By.ID, "btn"))).click()
```

Playwright 里直接写：

```python
page.click("#btn")     # 自动等待元素可见、可操作
```

Playwright 在**每个操作前都自动检查元素是否 ready**（可见、稳定、可操作），不需要手动等待。这就是为什么代码更简洁、更少报错。

## 4. 元素定位：比 Selenium 更智能

Playwright 除了传统定位，还有**按用户行为定位**（推荐）：

```python
# 传统方式（和 Selenium 类似）
page.click("button#login")
page.fill("input[name='username']", "test")

# 推荐方式：按用户视角定位（更稳定）
page.get_by_role("button", name="登录").click()
page.get_by_label("用户名").fill("test")
page.get_by_text("欢迎回来").click()
page.get_by_placeholder("请输入密码").fill("123456")
```

> **面试亮点**：Playwright 推荐使用 `get_by_role`、`get_by_label` 等"用户视角"定位，模拟真实用户操作，比按 ID/XPath 更稳定、更符合可访问性规范。

## 5. 实战：Playwright vs Selenium 同一个任务

**任务**：打开百度，搜索"Python"，打印第一个结果标题。

### Selenium 写法

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

driver = webdriver.Chrome()
driver.get("https://www.baidu.com")

wait = WebDriverWait(driver, 10)
search_box = wait.until(EC.visibility_of_element_located((By.ID, "kw")))
search_box.send_keys("Python")
search_box.submit()

first = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "h3.t")))
print(first.text)

driver.quit()
```

### Playwright 写法

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    
    page.goto("https://www.baidu.com")
    page.fill("#kw", "Python")
    page.click("#su")
    
    first = page.locator("h3.t").first    # locator 自动等待
    print(first.text_content())
    
    browser.close()
```

> **对比感受**：Playwright 少了 WebDriver 配置、少了显式等待，代码更短、更不易出错。

## 6. Playwright 的杀手级功能：拦截请求（Mock）

这是 Playwright 独有、Selenium 做不到的功能：**拦截和修改接口请求/响应**，用于模拟后端数据、测试异常场景。

```python
from playwright.sync_api import sync_playwright

def handle_route(route):
    # 拦截所有 /api/users 的请求，返回假数据
    route.fulfill(
        status=200,
        content_type="application/json",
        body='{"users": [{"id": 1, "name": "模拟用户"}]}'
    )

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    
    # 设置拦截规则
    page.route("**/api/users", handle_route)
    
    page.goto("https://example.com")
    # 页面加载 /api/users 时会被拦截，返回假数据
    
    browser.close()
```

**用途**：
- 后端接口还没开发完，前端先测（Mock 假数据）
- 模拟接口返回错误（测试异常处理）
- 拦截图片/CSS，加速测试

> **面试加分**：提到"Mock 接口响应"能体现你对 Playwright 的理解深度，Selenium 需要第三方库（如 selenium-wire）才能实现。

## 7. 异步模式：并发测试多个页面

```python
import asyncio
from playwright.async_api import async_playwright

async def test_page(url):
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto(url)
        title = await page.title()
        await browser.close()
        return title

async def main():
    urls = ["https://baidu.com", "https://bing.com"]
    results = await asyncio.gather(*[test_page(u) for u in urls])
    print(results)

asyncio.run(main())
```

> **应用场景**：同时测试多个浏览器、多个页面，大幅提速。

## 8. 什么时候选 Selenium，什么时候选 Playwright

**选 Selenium 的场景**：
- 公司老项目已经在用，维护成本高，不切换
- 需要支持旧浏览器（IE）
- 团队熟悉 Selenium，学习成本低

**选 Playwright 的场景**：
- 新项目，从零开始
- 需要 Mock 接口响应
- 需要自动等待，减少"元素找不到"的报错
- 需要异步并发测试

> **面试回答技巧**：不要贬低 Selenium 夸 Playwright，要说"各有适用场景"，体现你的客观和判断力。

## 9. 面试高频问答

**Q：Selenium 和 Playwright 的区别？**

最大区别是**等待机制**：Playwright 自带自动等待（每个操作前检查元素 ready），Selenium 需要手动写 WebDriverWait。另外 Playwright 自带浏览器、速度快（WebSocket 直连）、支持 Mock 接口。

**Q：Playwright 的自动等待是什么？**

Playwright 在执行 click/fill 等操作前，自动检查元素是否可见、稳定、可操作，不需要手动等待。大大减少"元素找不到"的报错。

**Q：Playwright 能 Mock 接口吗？**

能。用 `page.route()` 拦截请求，返回假数据。Selenium 不支持，需要第三方库。

**Q：Playwright 推荐什么定位方式？**

推荐"用户视角"定位：`get_by_role`、`get_by_label`、`get_by_text`，模拟真实用户操作，比 ID/XPath 更稳定。

## 10. 练习题

**练习 1**：用 Playwright 打开百度，搜索"Python"，打印第一个搜索结果标题（不用显式等待）。

<details><summary>参考答案</summary>

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto("https://www.baidu.com")
    page.fill("#kw", "Python")
    page.click("#su")
    
    first = page.locator("h3.t").first
    print(first.text_content())
    
    browser.close()
```

</details>

**练习 2**：用 Playwright 拦截 `/api/data` 接口，返回自定义 JSON，模拟后端未开发完的场景。

<details><summary>参考答案</summary>

```python
from playwright.sync_api import sync_playwright

def mock_api(route):
    route.fulfill(
        status=200,
        content_type="application/json",
        body='{"code":200,"data":[{"id":1,"name":"模拟数据"}]}'
    )

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.route("**/api/data", mock_api)
    page.goto("https://example.com")
    browser.close()
```

</details>

**练习 3（面试模拟）**：如果面试官问"你的框架用的 Selenium 还是 Playwright，为什么"，怎么回答？

<details><summary>参考答案</summary>

"老项目用 Selenium（维护成本低），新项目用 Playwright（自动等待、Mock 接口、速度快）。选择标准是：项目规模、团队熟悉度、是否需要 Mock、浏览器兼容性要求。我两者都用过，各有适用场景。"

</details>

## 小结

- Playwright 是微软的新一代工具，解决 Selenium 痛点（驱动管理、等待机制、速度）
- 最大亮点：**自动等待**（不需要 WebDriverWait）、**Mock 接口响应**（Selenium 做不到）
- 推荐用"用户视角"定位（get_by_role、get_by_label）
- 支持异步模式，适合并发测试
- 面试高频：Selenium vs Playwright 对比、自动等待原理、Mock 接口
