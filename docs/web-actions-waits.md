# 等待与常见操作

元素找不到，十有八九是"页面还没加载完就去点了"。等待是 Web 自动化最重要的基本功。

## 三种等待

### 1. 强制等待（最粗暴，不推荐）

```python
import time
time.sleep(2)   # 死等 2 秒，不管加载完没
```

### 2. 隐式等待（全局生效）

```python
driver.implicitly_wait(10)   # 找元素时最多等 10 秒，找到立刻继续
```

### 3. 显式等待（推荐，最灵活）

等到**指定条件**满足为止，超时则报错：

```python
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By

wait = WebDriverWait(driver, 10)

# 元素可见
btn = wait.until(EC.visibility_of_element_located((By.ID, "login")))
btn.click()

# 元素可点击
wait.until(EC.element_to_be_clickable((By.ID, "login"))).click()

# 页面标题包含
wait.until(EC.title_contains("首页"))
```

| 常用条件 | 说明 |
| --- | --- |
| `presence_of_element_located` | 元素存在于 DOM（不一定可见） |
| `visibility_of_element_located` | 元素可见 |
| `element_to_be_clickable` | 元素可点击 |
| `title_contains` | 标题包含 |
| `invisibility_of_element` | 元素消失（等加载动画消失用） |

## 下拉框处理（Select）

```python
from selenium.webdriver.support.ui import Select

select = Select(driver.find_element(By.ID, "city"))
select.select_by_visible_text("北京")    # 按显示文本
select.select_by_value("beijing")        # 按 value
select.select_by_index(2)                # 按序号
```

## 弹窗处理（alert/confirm）

```python
alert = driver.switch_to.alert
print(alert.text)      # 弹窗内容
alert.accept()         # 点"确定"
# alert.dismiss()      # 点"取消"
```

## 切换窗口与 iframe

```python
# 切换窗口（例如点击后打开新标签页）
driver.switch_to.window(driver.window_handles[-1])

# 进入 iframe（页面里嵌的"页面中的页面"）
driver.switch_to.frame(driver.find_element(By.ID, "frame-id"))
# 回到主页面
driver.switch_to.default_content()
```

## 鼠标与键盘高级操作

```python
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.keys import Keys

actions = ActionChains(driver)
actions.move_to_element(el).perform()          # 鼠标悬停
actions.double_click(el).perform()             # 双击
actions.context_click(el).perform()            # 右键

# 组合键，比如 Ctrl+A
el.send_keys(Keys.CONTROL + "a")
el.send_keys(Keys.ENTER)                       # 回车
```

## 执行 JavaScript（兜底神器）

有些元素常规方式点不动，直接执行 JS：

```python
# JS 点击（绕过遮挡）
driver.execute_script("arguments[0].click();", el)

# 滚动到元素可见
driver.execute_script("arguments[0].scrollIntoView();", el)

# 页面滚动到底部
driver.execute_script("window.scrollTo(0, document.body.scrollHeight)")
```

::: tip 经验总结
先隐式等待打底（`implicitly_wait(10)`），关键步骤再加显式等待；能用显式等待就别用 `time.sleep`，脚本速度会快很多。
:::
