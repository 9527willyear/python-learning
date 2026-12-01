# Web 自动化常见报错与验证码处理

> 实战篇：把 Selenium/Playwright 踩坑经验浓缩成"报错速查手册"。遇到问题先来这页查。

## 1. 最常见报错速查表

| 报错信息 | 原因 | 解决方案 |
| --- | --- | --- |
| `NoSuchElementException` | 元素找不到 | ①加显式等待 ②检查定位方式 ③看是否在 iframe/新窗口 |
| `TimeoutException` | 等待超时 | ①加长等待时间 ②检查元素是否真的出现 ③网络问题 |
| `ElementClickInterceptedException` | 元素被遮挡，点不到 | ①滚动到元素可见 ②用 JS 点击 ③等遮挡层消失 |
| `StaleElementReferenceException` | 元素已过期（页面刷新了） | 重新定位元素，不要复用旧的 el 变量 |
| `NoSuchWindowException` | 窗口句柄失效 | 检查 window_handles 是否正确 |
| `SessionNotCreatedException` | 浏览器/驱动版本不匹配 | 更新浏览器或驱动到匹配版本 |
| `ElementNotInteractableException` | 元素不可交互（隐藏/禁用） | 等元素可见/启用，或用 JS 强制操作 |

## 2. NoSuchElementException：元素找不到的排查清单

最常见的报错，按这个顺序排查：

### ① 页面还没加载完（80% 的原因）

```python
# ❌ 错误：页面刚打开就点
driver.get("https://example.com")
driver.find_element(By.ID, "btn").click()    # 元素还没渲染出来

# ✅ 正确：显式等待
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

wait = WebDriverWait(driver, 10)
wait.until(EC.element_to_be_clickable((By.ID, "btn"))).click()
```

### ② 元素在 iframe 里

```python
# 先切换到 iframe
driver.switch_to.frame(driver.find_element(By.ID, "iframe-id"))
driver.find_element(By.ID, "btn").click()
# 出来
driver.switch_to.default_content()
```

### ③ 元素在新窗口

```python
# 点击后打开新标签页
driver.find_element(By.ID, "link").click()
# 切换到新窗口
driver.switch_to.window(driver.window_handles[-1])
driver.find_element(By.ID, "btn").click()
```

### ④ 定位方式不对

在开发者工具（F12）的 Console 里验证：

```javascript
// 验证 CSS 选择器
$$("#kw")

// 验证 XPath
$x("//input[@id='kw']")
```

选不中说明定位写错了，改成能选中的。

### ⑤ 元素是动态生成的

有些元素 ID 每次刷新都变（比如 `id="btn-123abc"`），不能用 ID 定位，用 CSS 类名或 XPath 的 `contains`：

```python
driver.find_element(By.XPATH, "//*[contains(@id, 'btn-')]")
```

## 3. ElementClickInterceptedException：元素被遮挡

元素找到了，但点不动（被弹窗/遮罩层盖住）：

### 方案 1：滚动到元素可见

```python
driver.execute_script("arguments[0].scrollIntoView();", el)
el.click()
```

### 方案 2：用 JS 强制点击（绕过遮挡）

```python
driver.execute_script("arguments[0].click();", el)
```

### 方案 3：等遮挡层消失

```python
# 等加载动画消失
wait.until(EC.invisibility_of_element((By.CLASS_NAME, "loading")))
el.click()
```

## 4. StaleElementReferenceException：元素过期

页面刷新/跳转后，之前定位的元素失效了：

```python
# ❌ 错误：复用旧元素
el = driver.find_element(By.ID, "btn")
el.click()
driver.refresh()
el.click()    # 报错：元素过期

# ✅ 正确：重新定位
el = driver.find_element(By.ID, "btn")
el.click()
driver.refresh()
el = driver.find_element(By.ID, "btn")    # 重新定位
el.click()
```

> **经验**：每次页面变化（refresh、跳转、AJAX 更新）后，重新定位元素，不要复用旧变量。

## 5. 验证码的几种应对思路

自动化遇到验证码（图片验证码、滑块、短信验证码）怎么办？

### 方案 1：绕过验证码（最简单）

**找开发要"万能验证码"或"测试环境关闭验证码"**。这是企业里最常见的做法 —— 测试环境配置一个固定验证码（比如 `111111`），或直接关闭验证码功能。

### 方案 2：识别图片验证码（OCR）

```bash
pip install ddddocr
```

```python
import ddddocr

ocr = ddddocr.DdddOcr()
with open("captcha.png", "rb") as f:
    img_bytes = f.read()
code = ocr.classification(img_bytes)    # 识别结果
print(code)
```

**步骤**：截图验证码图片 → OCR 识别 → 填入输入框。

> **局限**：只适合简单的数字/字母验证码，复杂验证码（扭曲、干扰线）识别率低。

### 方案 3：滑块验证码（模拟拖动）

```python
from selenium.webdriver.common.action_chains import ActionChains

slider = driver.find_element(By.CLASS_NAME, "slider")
actions = ActionChains(driver)
actions.click_and_hold(slider)
actions.move_by_offset(200, 0)    # 拖动距离（需要计算缺口位置）
actions.release()
actions.perform()
```

**难点**：缺口位置要计算（截图分析或用第三方服务），纯 Selenium 很难做好，一般用专门的打码平台。

### 方案 4：短信验证码（找开发要测试接口）

让开发提供"测试环境短信接口"或"固定验证码"，不要真的去收短信。

> **企业实践**：验证码是为了防机器，自动化测试找开发配合绕过是最正经的做法。OCR 和打码平台是没办法的办法。

## 6. 常见报错处理实战：写一个健壮的点击函数

```python
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, ElementClickInterceptedException
import time

def robust_click(driver, locator, timeout=10, retries=3):
    """健壮的点击函数：处理常见报错"""
    wait = WebDriverWait(driver, timeout)
    
    for i in range(retries):
        try:
            # 1. 等元素可点击
            el = wait.until(EC.element_to_be_clickable(locator))
            
            # 2. 滚动到可见
            driver.execute_script("arguments[0].scrollIntoView();", el)
            time.sleep(0.5)
            
            # 3. 尝试点击
            el.click()
            return True
            
        except TimeoutException:
            print(f"第 {i+1} 次尝试：元素超时未出现")
            if i == retries - 1:
                driver.save_screenshot("error.png")
                raise
        
        except ElementClickInterceptedException:
            print(f"第 {i+1} 次尝试：元素被遮挡，用 JS 点击")
            driver.execute_script("arguments[0].click();", el)
            return True
        
        except Exception as e:
            print(f"第 {i+1} 次尝试失败: {e}")
            if i == retries - 1:
                raise
    
    return False

# 使用
robust_click(driver, (By.ID, "login-btn"))
```

> **框架化思维**：把常见报错处理封装成通用函数，所有地方复用，这就是框架的价值。

## 7. 面试高频问答

**Q：元素定位不到怎么排查？**

①加显式等待 ②检查是否在 iframe/新窗口 ③开发者工具验证定位方式 ④检查元素是否动态生成 ⑤截图看页面状态。

**Q：StaleElementReferenceException 是什么？**

元素过期。页面刷新/跳转后，之前定位的元素失效，需要重新定位。

**Q：怎么处理验证码？**

①找开发要测试环境万能验证码或关闭验证码（最常见）②简单图片验证码用 OCR（ddddocr）③滑块用模拟拖动或打码平台。

**Q：ElementClickInterceptedException 怎么处理？**

①滚动到元素可见 ②用 JS 点击（execute_script）③等遮挡层消失。

**Q：怎么提高脚本的稳定性（减少偶发失败）？**

①用显式等待不用 time.sleep ②封装健壮的点击/输入函数（处理遮挡、过期）③失败自动重跑（pytest-rerunfailures）④失败截图留证。

## 8. 练习题

**练习 1**：写一个函数 `wait_and_click(driver, locator)`，处理元素遮挡（先滚动再点击，失败用 JS）。

<details><summary>参考答案</summary>

```python
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import ElementClickInterceptedException

def wait_and_click(driver, locator):
    wait = WebDriverWait(driver, 10)
    el = wait.until(EC.element_to_be_clickable(locator))
    driver.execute_script("arguments[0].scrollIntoView();", el)
    
    try:
        el.click()
    except ElementClickInterceptedException:
        driver.execute_script("arguments[0].click();", el)
```

</details>

**练习 2**：写一个函数识别图片验证码（假设验证码图片已保存为 captcha.png）。

<details><summary>参考答案</summary>

```python
import ddddocr

def recognize_captcha(image_path):
    ocr = ddddocr.DdddOcr()
    with open(image_path, "rb") as f:
        img_bytes = f.read()
    return ocr.classification(img_bytes)

code = recognize_captcha("captcha.png")
print(f"识别结果: {code}")
```

</details>

**练习 3（面试模拟）**：面试官问"你的脚本稳定性怎么样，怎么保证"，怎么回答？

<details><summary>参考答案</summary>

"用显式等待代替 sleep；封装健壮的点击/输入函数处理遮挡、过期；失败自动重跑 3 次；失败截图留证；关键步骤加日志；定期清理偶发失败的用例，分析原因优化。整体稳定性在 95% 以上。"

</details>

## 小结

- 元素找不到按清单排查：等待 → iframe → 新窗口 → 定位方式 → 动态生成
- 元素被遮挡：滚动 / JS 点击 / 等遮挡层消失
- 元素过期：重新定位，不要复用旧变量
- 验证码：优先找开发绕过（万能验证码/关闭），其次 OCR/打码平台
- 封装健壮的操作函数（处理常见报错），框架化思维
