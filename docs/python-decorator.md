# 装饰器与闭包

> 面试必考，也是看懂 pytest、Allure、Flask 源码的钥匙。这一章的目标：让你不仅会用 `@`，还能自己写出装饰器。

## 1. 先理解一个前提：函数也是"对象"

在 Python 里，函数和数字、字符串一样，是一种数据：

```python
def greet():
    return "你好"

# 函数可以赋值给变量
f = greet
print(f())          # 你好

# 函数可以作为参数传递
def run(func):
    print(func())

run(greet)          # 你好
```

> **这是理解装饰器的地基**：函数可以被当作参数传来传去。如果这一点不理解，后面全是天书。

## 2. 闭包：函数里"住着"另一个函数

看这段代码：

```python
def outer():
    msg = "你好"                # 外层函数的变量

    def inner():                # 内层函数
        return msg              # 引用了外层的变量

    return inner                # 把内层函数作为返回值返回

f = outer()
print(f())                      # 你好 —— outer 已经执行完了，msg 竟然还在！
```

**闭包** = 内层函数 + 它记住的外层变量。即使外层函数执行完了，内层函数仍然"记得" `msg`。

> **类比**：闭包像"寄养"—— 内层函数被寄养出去了，但它随身带着外层函数的"行李"（变量）。

## 3. 装饰器：给函数"戴帽子"

### 场景：统计函数执行时间

有很多函数都想统计执行耗时。不用装饰器的写法（重复代码噩梦）：

```python
import time

def task1():
    start = time.time()
    time.sleep(1)
    print("耗时", time.time() - start)

def task2():
    start = time.time()
    time.sleep(2)
    print("耗时", time.time() - start)
```

每个函数里都复制了一遍"统计耗时"的逻辑。这时候装饰器登场 —— **把"加功能"这件事抽出来，做成一个通用的"帽子"**：

```python
import time

def timer(func):                        # 装饰器：接收一个函数
    def wrapper(*args, **kwargs):       # wrapper：包装后的新函数
        start = time.time()
        result = func(*args, **kwargs)  # 执行原函数
        print(f"{func.__name__} 耗时 {time.time() - start:.2f} 秒")
        return result                   # 返回原函数的结果
    return wrapper                      # 返回包装后的函数

@timer                                  # 戴帽子：等价于 task1 = timer(task1)
def task1():
    time.sleep(1)

@timer
def task2():
    time.sleep(2)

task1()    # task1 耗时 1.00 秒
task2()    # task2 耗时 2.01 秒
```

**`@timer` 就是语法糖**，等价于 `task1 = timer(task1)`。原函数不变，被"包"了一层计时逻辑。

### 执行流程一步步看

1. 定义装饰器 `timer`：接收函数，返回包装后的新函数
2. `@timer` 写在 `task1` 上面 → Python 执行 `task1 = timer(task1)`
3. 之后调用 `task1()`，实际执行的是 `wrapper()`（里面先计时、再执行原函数）

> **类比**：装饰器像"手机壳" —— 手机（原函数）没变，壳（装饰器）给它加了防摔功能，之后用手机时先经过壳。

## 4. 带参数的装饰器：再包一层

如果装饰器本身要参数（比如 `@timer(unit="ms")`），就要再包一层：

```python
def timer(unit):
    def decorator(func):                # 第二层：接收函数
        def wrapper(*args, **kwargs):   # 第三层：包装后的函数
            start = time.time()
            result = func(*args, **kwargs)
            elapsed = time.time() - start
            print(f"耗时 {elapsed:.2f} {unit}")
            return result
        return wrapper
    return decorator

@timer(unit="ms")    # 等价于 task = timer("ms")(task)
def task():
    time.sleep(0.5)

task()
```

> **记忆**：带参数的装饰器是三层嵌套。第一层收装饰器参数，第二层收函数，第三层做包装。

## 5. 保留原函数信息：functools.wraps

装饰器包装后，原函数的名字、文档会丢失（`func.__name__` 变成 `wrapper`）。用 `@functools.wraps` 保留：

```python
import functools

def timer(func):
    @functools.wraps(func)      # 保留原函数的名字和文档
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return result
    return wrapper

@timer
def task():
    """这是任务函数"""
    pass

print(task.__name__)    # task（不加 wraps 会变成 wrapper）
```

写生产用装饰器时**必须加 `@functools.wraps`**，否则 pytest 这类依赖函数名的框架会出问题。

## 6. 面试实战：手写一个装饰器

**题目**：写一个装饰器，统计函数被调用的次数。

```python
def count_calls(func):
    count = 0                              # 闭包记住次数
    def wrapper(*args, **kwargs):
        nonlocal count                     # 声明修改外层变量
        count += 1
        print(f"第 {count} 次调用")
        return func(*args, **kwargs)
    return wrapper

@count_calls
def hello():
    print("hello")

hello()    # 第 1 次调用
hello()    # 第 2 次调用
```

> `nonlocal`：声明使用外层（非全局）的变量，和 `global` 类似但作用于闭包。面试常问。

## 7. 装饰器在自动化中的真实应用

### pytest 的 fixture 就是装饰器

```python
@pytest.fixture          # 这就是一个装饰器！
def driver():
    d = webdriver.Chrome()
    yield d
    d.quit()
```

### 用装饰器实现"自动截图"

```python
import functools

def screenshot_on_fail(func):
    @functools.wraps(func)
    def wrapper(driver, *args, **kwargs):
        try:
            return func(driver, *args, **kwargs)
        except Exception as e:
            driver.save_screenshot(f"{func.__name__}_error.png")
            raise
    return wrapper

@screenshot_on_fail
def test_login(driver):
    driver.find_element(By.ID, "login").click()
    assert "首页" in driver.title
```

测试失败时自动截图，所有用例都能用 —— 这就是装饰器的威力：**一次编写，到处使用**。

## 8. 练习题

**练习 1**：写一个装饰器 `log`，在函数执行前打印"开始执行 xxx"。

<details><summary>参考答案</summary>

```python
import functools

def log(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"开始执行 {func.__name__}")
        return func(*args, **kwargs)
    return wrapper

@log
def task():
    print("干活中")

task()
```

</details>

**练习 2**：写一个带参数的装饰器 `retry(n)`，函数失败时重试 n 次。

<details><summary>参考答案</summary>

```python
import functools
import time

def retry(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for i in range(n):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    print(f"第 {i+1} 次失败: {e}")
                    if i == n - 1:
                        raise
                    time.sleep(1)
        return wrapper
    return decorator

@retry(3)
def unstable():
    import random
    if random.random() < 0.7:
        raise Exception("随机失败")
    return "成功"

print(unstable())
```

</details>

**练习 3（面试模拟）**：解释一下 `@pytest.fixture` 和 `@classmethod` 的区别。

<details><summary>参考答案</summary>

`@pytest.fixture` 是 pytest 框架定义的装饰器，标记一个函数为"测试前置/后置的准备函数"，框架会自动注入。
`@classmethod` 是 Python 内置装饰器，把方法标记为"类方法"，第一个参数是 cls（类本身）而不是 self（实例）。
两者都是装饰器，但用途完全不同：一个是测试框架的功能，一个是面向对象的语法。

</details>

## 小结

- 函数是对象，可以赋值、传参、作为返回值 —— 这是理解装饰器的地基
- 闭包 = 内层函数 + 记住的外层变量；`nonlocal` 用于修改外层变量
- 装饰器 = 接收函数、返回包装后函数的工具；`@` 是语法糖
- 带参数的装饰器是三层嵌套
- 生产装饰器必须加 `@functools.wraps` 保留原函数信息
- pytest 的 `@pytest.fixture` 就是装饰器的真实应用
