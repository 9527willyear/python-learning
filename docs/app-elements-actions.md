# 元素定位与手机操作

## 元素定位

用 Appium Inspector 查看元素属性后，用以下方式定位：

```python
from appium.webdriver.common.appiumby import AppiumBy

# id 定位（resource-id，最稳定）
driver.find_element(AppiumBy.ID, "com.example:id/login_btn")

# accessibility id（content-desc 描述，跨平台通用）
driver.find_element(AppiumBy.ACCESSIBILITY_ID, "登录")

# xpath 定位（功能最强）
driver.find_element(AppiumBy.XPATH, "//android.widget.Button[@text='登录']")
driver.find_element(AppiumBy.XPATH, "//*[contains(@text,'登录')]")

# class name（通常要配合 xpath，不建议单独用）
driver.find_element(AppiumBy.CLASS_NAME, "android.widget.Button")
```

**安卓专属：UiAutomator 语法**

```python
driver.find_element(
    AppiumBy.ANDROID_UIAUTOMATOR,
    'new UiSelector().text("登录")'
)
```

## 基本操作

```python
el = driver.find_element(AppiumBy.ID, "com.example:id/input")
el.click()                      # 点击
el.send_keys("输入内容")         # 输入
el.clear()                      # 清空
print(el.text)                  # 文本
print(el.get_attribute("enabled"))   # 属性

# 返回键、Home 键等
driver.back()                   # 相当于按返回键
driver.press_keycode(3)         # 3=Home 键，4=返回键
```

## 等待（和 Selenium 一样的思路）

```python
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from appium.webdriver.common.appiumby import AppiumBy

driver.implicitly_wait(10)     # 隐式等待

wait = WebDriverWait(driver, 15)
wait.until(EC.visibility_of_element_located(
    (AppiumBy.ID, "com.example:id/result")
))
```

## 滑动与手势

手机屏幕没有鼠标滚轮，翻页要靠滑动：

```python
from appium.webdriver.common.touch_action import TouchAction

size = driver.get_window_size()
x = size["width"] // 2
y_start = int(size["height"] * 0.8)     # 从屏幕 80% 处
y_end = int(size["height"] * 0.2)       # 滑到 20% 处（向上滑）

TouchAction(driver).long_press(x, y_start).move_to(x, y_end).release().perform()
```

新版 W3C 手势写法（推荐）：

```python
from selenium.webdriver.common.actions.pointer_input import PointerInput
from selenium.webdriver.common.actions.action_builder import ActionBuilder

finger = PointerInput(PointerInput.Kind.TOUCH, "finger")
actions = ActionBuilder(driver, mouse=finger)
actions.pointer_action.move_to_location(x, y_start)
actions.pointer_action.pointer_down()
actions.pointer_action.move_to_location(x, y_end)
actions.pointer_action.release()
actions.perform()
```

## 实战：自动完成一次登录

```python
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy

caps = {
    "platformName": "Android",
    "appium:deviceName": "emulator-5554",
    "appium:appPackage": "com.example.app",
    "appium:appActivity": ".MainActivity",
    "appium:automationName": "UiAutomator2"
}

driver = webdriver.Remote("http://127.0.0.1:4723",
                          options=UiAutomator2Options().load_capabilities(caps))
driver.implicitly_wait(10)

# 输入账号密码，点击登录
driver.find_element(AppiumBy.ID, "com.example.app:id/et_user").send_keys("test")
driver.find_element(AppiumBy.ID, "com.example.app:id/et_pwd").send_keys("123456")
driver.find_element(AppiumBy.ID, "com.example.app:id/btn_login").click()

# 断言登录成功
home = driver.find_element(AppiumBy.XPATH, "//*[contains(@text,'首页')]")
assert home.is_displayed()
print("登录测试通过")

driver.quit()
```

## 和 Web 自动化的对照

| Web（Selenium） | APP（Appium） | 说明 |
| --- | --- | --- |
| `By.ID / By.CSS_SELECTOR` | `AppiumBy.ID / XPATH` | 定位思路一样 |
| 浏览器页面 | 手机 App | driver 的获取方式不同 |
| 点击/输入 | 点击/输入 | API 基本通用 |
| 滚动滚动条 | 滑动手势 | 移动端特有 |
| 无返回键 | `driver.back()` | 移动端特有 |

学会了 Web 自动化再学 APP 自动化，核心知识（定位、等待、PO 模式）几乎完全复用。

::: tip 学习建议
先拿系统自带的"设置"App 练手（包名 `com.android.settings`）：打开设置 → 点进某个菜单 → 断言页面文本。不用装任何第三方 App，最安全。
:::
