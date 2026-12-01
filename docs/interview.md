# 面试宝典：高频题汇总

> 把整本手册的内容浓缩成面试问答形式。面试前把这一页过一遍，覆盖自动化测试岗位 80% 的常见考点。

## Python 基础类

**Q：Python 的可变类型和不可变类型有哪些？**

不可变：int、float、str、bool、tuple。可变：list、dict、set。可变对象可以原地修改，不可变对象修改时创建新对象。

**Q：`is` 和 `==` 的区别？**

`is` 判断是不是同一个对象（内存地址），`==` 判断内容是否相等。`a == b` 为 True 时 `a is b` 可能为 False。

**Q：深拷贝和浅拷贝的区别？**

浅拷贝只复制外层容器，内层对象共享；深拷贝递归复制所有层。`b = a[:]` 是浅拷贝，`copy.deepcopy(a)` 是深拷贝。

**Q：`*args` 和 `**kwargs` 是什么？**

`*args` 收集任意多个位置参数（形成元组），`**kwargs` 收集任意多个关键字参数（形成字典）。用于参数数量不固定的函数。

**Q：Python 的 GIL 是什么？**

全局解释器锁，同一时刻只允许一个线程执行 Python 代码。导致多线程无法利用多核 CPU 做计算，但 IO 密集任务不受影响（等待时释放 GIL）。

**Q：列表推导式是什么？**

`[表达式 for 变量 in 序列 if 条件]`，一行代码生成列表。例如 `[i**2 for i in range(10)]`。

## Python 进阶类

**Q：什么是装饰器？写一个计时装饰器。**

装饰器是接收函数、返回包装后函数的工具，用于给函数加功能而不改原代码。

```python
import time, functools

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        print(f"耗时 {time.time() - start:.2f}s")
        return result
    return wrapper
```

**Q：什么是生成器？yield 和 return 的区别？**

生成器是用 `yield` 写的迭代器，按需产出不占内存。`return` 结束函数，`yield` 暂停并记住进度。

**Q：怎么防止 SQL 注入？**

用参数化查询 `cursor.execute("SELECT * FROM t WHERE id = %s", (id,))`，不要字符串拼接。

**Q：可变默认参数的坑是什么？**

`def f(box=[])` 中默认列表只创建一次，多次调用共享。应该用 `box=None`，函数内 `if box is None: box = []`。

## Web 自动化类

**Q：Selenium 的等待有哪几种？**

强制等待（time.sleep）、隐式等待（implicitly_wait，全局）、显式等待（WebDriverWait + expected_conditions，推荐）。

**Q：元素定位方式有哪些？优先级？**

ID、name、class、tag、link_text、CSS 选择器、XPath。优先 ID，其次 CSS，复杂场景用 XPath。

**Q：元素定位不到怎么排查？**

①页面没加载完（加显式等待）②元素在 iframe 里（switch_to.frame）③元素在新窗口（switch_to.window）④定位方式不对（开发者工具验证）⑤元素被遮挡（用 JS 点击）。

**Q：什么是 Page Object 模式？**

把页面封装成类，元素定位和操作写在页面对象里，测试用例只描述业务步骤。好处：页面改版只改页面对象，用例不用动。

**Q：怎么处理下拉框、弹窗、iframe？**

下拉框用 `Select` 类；弹窗用 `switch_to.alert`；iframe 用 `switch_to.frame()`，出来用 `default_content()`。

## 接口自动化类

**Q：接口测试的流程？**

抓包分析接口 → 用 requests 模拟请求 → 断言响应（状态码、响应体、数据库）。

**Q：GET 和 POST 的区别？**

GET 查询，参数在 URL，无 Body；POST 提交，参数在 Body。GET 可收藏可缓存，POST 不能。

**Q：怎么保持登录状态？**

用 `requests.Session()` 保持 Cookie，或登录后提取 token 放进 `session.headers`。

**Q：断言一般断言什么？**

状态码、响应体关键字段、响应时间、数据库数据一致性。

**Q：怎么处理接口依赖（B 接口依赖 A 接口的数据）？**

A 接口响应中提取数据（如 token、id），存到变量或 session，传给 B 接口。用 fixture 做前置。

**Q：HTTP 状态码分类？**

2xx 成功、3xx 重定向、4xx 客户端错误（400 参数错、401 未登录、404 不存在）、5xx 服务器错误。

## pytest 类

**Q：fixture 的 scope 有哪些？**

function（默认）、class、module、session。session 级所有用例共享一次初始化（如登录）。

**Q：conftest.py 是什么？**

pytest 自动加载的配置文件，放共享 fixture 和钩子函数，同目录测试文件都能用。

**Q：怎么做数据驱动？**

`@pytest.mark.parametrize("输入,期望", [(...), (...)])`，一份代码跑多组数据。

**Q：怎么并行执行、失败重跑？**

并行：`pytest -n 4`（pytest-xdist）。重跑：`pytest --reruns 3`（pytest-rerunfailures）。

**Q：冒烟测试怎么落地？**

`@pytest.mark.smoke` 标记核心用例，`pytest -m smoke` 只跑冒烟，Jenkins 提交代码时触发。

## APP 自动化类

**Q：Appium 的原理？**

C/S 架构：Python 脚本 → Appium Server → 手机。通过 Desired Capabilities 指定平台和 App。

**Q：怎么查 App 的包名和 Activity？**

打开 App 后执行 `adb shell dumpsys window | grep mCurrentFocus`。

**Q：App 元素定位方式？**

id（resource-id）、accessibility_id（content-desc）、xpath、UiAutomator 语法。用 Appium Inspector 查看元素。

**Q：怎么实现滑动操作？**

W3C 手势：PointerInput + ActionBuilder，模拟按下 → 移动 → 释放。

## 数据库类

**Q：增删改查的 SQL？**

INSERT（增）、SELECT（查）、UPDATE（改）、DELETE（删）。UPDATE/DELETE 必须加 WHERE。

**Q：JOIN 的类型？**

INNER JOIN（交集）、LEFT JOIN（左表全保留）、RIGHT JOIN（右表全保留）。

**Q：怎么统计每个用户的订单数？**

`SELECT user_id, COUNT(*) FROM orders GROUP BY user_id`

## CI/CD 类

**Q：什么是 CI/CD？**

CI 持续集成：提交代码自动测试；CD 持续部署：测试通过自动部署。

**Q：Jenkins 怎么配置自动化测试？**

创建 Job → 配 Git 仓库 → 配触发（定时 cron 或 Webhook）→ 构建脚本跑 pytest → publishHTML 发报告 → 邮件通知。

**Q：Pipeline 和 Freestyle 的区别？**

Freestyle 网页配置简单但死板；Pipeline 用 Jenkinsfile 代码定义，可版本控制、更灵活。

## 面试技巧建议

- **答不出别硬编**：说"这个我了解不深，但我知道相关的 xxx"，展示知识广度
- **引导话题**：在自我介绍里埋钩子（"我做过的项目用了 PO 模式 + pytest + Jenkins 流水线"），让面试官顺着你熟的方向问
- **准备项目细节**：能讲清楚你框架的目录结构、遇到过什么坑怎么解决（比如偶发失败怎么处理）
- **代码题常考**：写一个装饰器/生成器、列表去重、字符串处理，平时多手写
