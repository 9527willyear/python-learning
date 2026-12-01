# 元素定位详解

自动化的一切操作都要先"找到元素"。按 F12 打开开发者工具，点左上角箭头图标，再点页面元素，就能看到它的 HTML 结构。

## 八种定位方式

```python
from selenium.webdriver.common.by import By

driver.find_element(By.ID, "kw")                          # id 属性
driver.find_element(By.NAME, "username")                  # name 属性
driver.find_element(By.CLASS_NAME, "btn")                 # class（只能填一个类名）
driver.find_element(By.TAG_NAME, "input")                 # 标签名
driver.find_element(By.LINK_TEXT, "登录")                  # 链接完整文本
driver.find_element(By.PARTIAL_LINK_TEXT, "登")            # 链接部分文本
driver.find_element(By.CSS_SELECTOR, "#kw")               # CSS 选择器
driver.find_element(By.XPATH, "//input[@id='kw']")        # XPath
```

## 选择优先级（实用建议）

1. **id 优先**：`By.ID` 最稳定最快，有 id 就用 id
2. 没有 id 用 **CSS 选择器**（简洁、性能好）
3. 复杂场景用 **XPath**（功能最强，可以按文本、按层级找）

## CSS 选择器速查

```python
By.CSS_SELECTOR, "#login-btn"               # id=login-btn
By.CSS_SELECTOR, ".submit"                  # class=submit
By.CSS_SELECTOR, "input[type='password']"   # 按属性
By.CSS_SELECTOR, "div.panel input"          # 后代元素
By.CSS_SELECTOR, "ul > li"                  # 直接子元素
```

## XPath 速查

```python
"//input[@id='kw']"                    # 按属性定位
"//button[text()='登录']"              # 按文本定位
"//div[@class='menu']//a"             # 层级定位
"//input[@placeholder='请输入账号']"    # 按 placeholder
"//*[contains(text(),'忘记密码')]"     # 包含某文本
```

## find_element 与 find_elements

```python
# 单个元素：找不到会报错
el = driver.find_element(By.ID, "kw")

# 多个元素：返回列表，找不到返回空列表（不报错）
links = driver.find_elements(By.TAG_NAME, "a")
for link in links:
    print(link.text, link.get_attribute("href"))
```

## 定位到之后能做什么

```python
el = driver.find_element(By.ID, "kw")
el.click()                                # 点击
el.send_keys("要输入的内容")               # 输入
el.clear()                                # 清空输入框
print(el.text)                            # 元素文本
print(el.get_attribute("href"))           # 某个属性的值
print(el.is_displayed())                  # 是否可见
```

## 实战：抓取搜索结果标题

```python
from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()
driver.get("https://www.baidu.com")

driver.find_element(By.ID, "kw").send_keys("Python")
driver.find_element(By.ID, "su").click()

import time
time.sleep(2)   # 简单等待结果加载（正式项目用显式等待）

results = driver.find_elements(By.CSS_SELECTOR, "h3.t")
for r in results:
    print(r.text)

driver.quit()
```

::: tip 调试技巧
在开发者工具的 Console 里用 `$x("//input[@id='kw']")` 测试 XPath，用 `$$("#kw")` 测试 CSS 选择器，选中结果会高亮，先验证再写进代码。
:::
