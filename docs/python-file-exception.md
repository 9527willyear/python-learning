# 文件与异常处理

> 两个看似无关的主题，其实是同一个问题：**程序如何和"不可靠的外部世界"打交道**。文件可能不存在、编码可能不对、网络可能超时 —— 异常处理就是给这些意外兜底。

## 1. 文件读写：三种模式的直觉理解

```python
# r 读取（默认）—— 文件不存在就报错
# w 写入 —— 会清空原内容（小心！）
# a 追加 —— 在末尾接着写，不清空
```

**最容易踩的坑：w 模式的"清空"**。很多人想追加却用了 w，结果把旧数据全抹了。记法：

- `w` = write = **重写**（覆盖，旧内容没了）
- `a` = append = **追加**（旧内容保留）

### with 语句：自动关门的习惯

```python
with open("test.txt", "r", encoding="utf-8") as f:
    content = f.read()
# 出了 with 代码块，文件自动关闭
```

为什么推荐 with？对比两种写法：

```python
# 不用 with（危险写法）
f = open("test.txt", "r")
content = f.read()
f.close()           # 如果 read() 中途报错，close 永远不会执行
                    # 文件就一直占用着，Windows 下可能导致文件被锁定

# 用 with（推荐）
with open("test.txt", "r") as f:
    content = f.read()
# 无论是否出错，文件都会被正确关闭
```

> **记忆点**：`with` 是 Python 的"用完自动收拾"机制。以后看到 with，就知道"这是个需要收尾的资源"。

## 2. 编码：为什么会出现乱码

你写 `"你好"` 保存到文件，别人打开却看到 `浣犲ソ` —— 这就是编码问题。

**原理**：计算机只存数字（字节），"你好"要变成字节需要一套"翻译规则"，这套规则叫**编码**。写文件时用 UTF-8 翻译，读文件时用 GBK 翻译，同一套字节被两套规则翻译，就乱码了。

**解决办法**：读写都指定 UTF-8，保持一致：

```python
# 写
with open("a.txt", "w", encoding="utf-8") as f:
    f.write("你好")

# 读（必须用同一个编码）
with open("a.txt", "r", encoding="utf-8") as f:
    print(f.read())     # 你好
```

> Windows 默认用 GBK，Mac/Linux 默认 UTF-8。跨平台协作时，**显式指定 encoding="utf-8" 是救命的**。

## 3. JSON：程序之间传递数据的"普通话"

不同程序之间传数据，需要一个通用格式，JSON 就是这个格式。

```python
import json

# 把 Python 对象变成 JSON 字符串（序列化）
data = {"name": "张三", "age": 18, "tags": ["vip"]}
text = json.dumps(data, ensure_ascii=False)
print(text)   # {"name": "张三", "age": 18, "tags": ["vip"]}

# 把 JSON 字符串变回 Python 对象（反序列化）
obj = json.loads(text)
print(obj["name"])    # 张三
```

**`ensure_ascii=False` 是什么？** 不加它，中文会被转成 `\u4f60\u597d` 这样的转义符。加上它，中文直接以原文输出。接口测试打印响应时必加。

### 文件版：dump 和 load

```python
# 写入文件
with open("user.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

# 从文件读取
with open("user.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)
```

> **记忆点**：带 `s` 的（dumps/loads）操作**字符串**，不带 s 的（dump/load）操作**文件**。

## 4. 异常：程序也会"死"，怎么办

程序遇到意外会"崩溃"。比如：

```python
num = int("abc")
# ValueError: invalid literal for int()
```

程序直接终止，后面的代码再也不执行了。这在脚本里很要命 —— 自动化测试跑到一半崩了，后面的用例全都没跑。

**异常处理就是让程序"带病工作"**：出错不崩溃，而是执行备用的处理逻辑。

### try/except 的基本结构

```python
try:
    num = int(input("输入数字："))
    print(100 / num)
except ValueError:
    print("输入的不是数字")        # 只处理 ValueError
except ZeroDivisionError:
    print("不能除以 0")            # 只处理除 0 错误
```

工作流程：
1. try 里的代码正常执行
2. 一旦出错，**跳到**匹配的 except 执行，然后继续往后走（程序没死）
3. 没出错则跳过所有 except

### 兜底：捕获所有异常

```python
try:
    do_something()
except Exception as e:
    print(f"出错了：{e}")
```

`Exception` 是所有异常的"父类"，能捕获大部分错误。**注意**：兜底的 except 要放最后，因为它会"截胡"，让前面的精确 except 失效。

### finally：无论成败都要执行的收尾

```python
try:
    f = open("data.txt")
    process(f)
except FileNotFoundError:
    print("文件不存在")
finally:
    print("清理资源")   # 无论是否出错都执行
```

`finally` 常用于释放资源（关闭浏览器、关闭数据库连接），保证"无论程序怎么死，资源都正确释放"。

### raise：主动抛出异常

不仅程序会抛异常，**你也可以主动制造异常**，告诉调用者"这里出错了"：

```python
def login(username, password):
    if not username:
        raise ValueError("用户名不能为空")
    if len(password) < 6:
        raise ValueError("密码至少 6 位")
    return "登录成功"

# 调用方可以捕获
try:
    login("", "123456")
except ValueError as e:
    print(f"登录失败：{e}")
```

`raise` 是"报错的权利"—— 你的函数可以主动告诉调用者哪里不对。

## 5. 异常在自动化中的实战价值

### 场景 1：测试脚本不能因为一个失败就全部中断

```python
for case in test_cases:
    try:
        run_case(case)
        print(f"{case.name}: 通过")
    except Exception as e:
        print(f"{case.name}: 失败 - {e}")
        save_screenshot(case)   # 失败截图留证
```

### 场景 2：Selenium 定位失败时截图

```python
try:
    btn = driver.find_element(By.ID, "login")
    btn.click()
except NoSuchElementException:
    driver.save_screenshot("error.png")
    raise      # 继续抛出，让 pytest 标记失败
```

`except` 之后 `raise` 单独出现，表示"处理完之后，再把原异常继续抛出去"。

## 6. 常见错误速查

| 问题 | 原因 | 解决 |
| --- | --- | --- |
| 乱码 | 读写编码不一致 | 统一加 `encoding="utf-8"` |
| `FileNotFoundError` | 文件不存在 | 先 `os.path.exists()` 判断 |
| 程序崩溃后文件丢失 | w 模式覆盖写 | 想追加用 a 模式 |
| 异常被吞，bug 难找 | `except: pass` 裸捕获 | 至少 `print(e)` 记录日志 |

## 7. 练习题

**练习 1**：写一个函数 `safe_div(a, b)`，除 0 时返回 None 而不是崩溃。

<details><summary>参考答案</summary>

```python
def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

print(safe_div(10, 2))    # 5.0
print(safe_div(10, 0))    # None
```

</details>

**练习 2**：写一个函数 `read_json(path)`，文件不存在时返回空字典，JSON 格式错误时抛出自定义错误。

<details><summary>参考答案</summary>

```python
import json
import os

def read_json(path):
    if not os.path.exists(path):
        return {}
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError as e:
        raise ValueError(f"JSON 格式错误：{e}")
```

</details>

**练习 3**：写一个程序读取 1.txt 到 5.txt，其中有的文件可能不存在，要求跳过不存在的文件继续处理，最后打印成功处理了几个。

<details><summary>参考答案</summary>

```python
success = 0
for i in range(1, 6):
    try:
        with open(f"{i}.txt", "r", encoding="utf-8") as f:
            content = f.read()
        print(f"{i}.txt 处理完成")
        success += 1
    except FileNotFoundError:
        print(f"{i}.txt 不存在，跳过")
print(f"共成功处理 {success} 个文件")
```

</details>

## 小结

- `w` 覆盖写，`a` 追加写；`with` 保证资源自动关闭
- 乱码 = 编码不一致；统一 `encoding="utf-8"`
- JSON 的 dumps/loads 是字符串，dump/load 是文件；中文要加 `ensure_ascii=False`
- try/except 让程序"带病工作"；finally 保证收尾
- `raise` 可以主动报错；自动化中异常处理能防止一个失败拖垮全部
