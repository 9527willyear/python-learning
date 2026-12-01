# 环境搭建与第一个脚本

Web 自动化的主流工具是 **Selenium**：用代码控制浏览器，模拟人的点击、输入、翻页操作。常用于自动化测试，也可用于自动化办公、数据采集。

## 原理一句话

你的 Python 脚本 → 通过 WebDriver（浏览器驱动）→ 控制浏览器。就像雇了一个司机帮你开车，你只管下指令。

## 环境搭建

**1. 安装库**

```bash
pip install selenium
```

**2. 浏览器驱动**

Selenium 4.6+ 会自动下载管理驱动（Selenium Manager），大多数情况下**不需要手动下载 chromedriver**，直接写代码即可。如果遇到驱动问题，可到 [Chrome for Testing](https://googlechromelabs.github.io/chrome-for-testing/) 手动下载与浏览器版本一致的驱动。

## 第一个脚本：打开浏览器并搜索

```python
from selenium import webdriver
from selenium.webdriver.common.by import By

# 启动浏览器
driver = webdriver.Chrome()

# 打开网页
driver.get("https://www.baidu.com")

# 找到搜索框，输入关键词，回车
search_box = driver.find_element(By.ID, "kw")
search_box.send_keys("Python 自动化")
search_box.submit()

# 打印页面标题
print(driver.title)

# 关闭浏览器
driver.quit()
```

运行后你会看到浏览器自动打开、自动搜索 —— 这就是 Web 自动化的雏形。

## webdriver 常用浏览器

```python
driver = webdriver.Chrome()      # 谷歌浏览器（最常用）
driver = webdriver.Edge()        # Edge
driver = webdriver.Firefox()     # 火狐
```

## 无头模式（后台运行，不弹窗口）

测试跑批时不希望弹浏览器窗口，用无头模式：

```python
from selenium.webdriver.chrome.options import Options

options = Options()
options.add_argument("--headless")            # 无头模式
options.add_argument("--window-size=1920,1080")  # 无头模式要指定窗口大小

driver = webdriver.Chrome(options=options)
driver.get("https://www.baidu.com")
print(driver.title)
driver.quit()
```

## 常用基本操作

| 操作 | 代码 |
| --- | --- |
| 打开网址 | `driver.get(url)` |
| 页面标题 | `driver.title` |
| 当前网址 | `driver.current_url` |
| 刷新 | `driver.refresh()` |
| 前进/后退 | `driver.forward()` / `driver.back()` |
| 截图 | `driver.save_screenshot("a.png")` |
| 窗口最大化 | `driver.maximize_window()` |
| 关闭 | `driver.quit()` |

::: warning 常见坑
- 代码跑完立刻 `driver.quit()`，页面瞬间关闭，调试时可以先注释掉 quit
- `find_element` 找不到元素会抛 `NoSuchElementException`，多半是定位方式不对或页面没加载完（见等待页）
:::
