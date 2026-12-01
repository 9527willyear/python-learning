# 流程控制

> 程序默认从上往下逐行执行。流程控制就是告诉程序：**什么时候该拐弯（if）、什么时候该转圈（循环）**。这一章把这两个"拐弯转圈"的规则讲透。

## 1. if 判断：程序的岔路口

### 从生活场景理解

"如果下雨就带伞，否则不带"——这就是 if 的思维。程序里的写法：

```python
weather = "雨"

if weather == "雨":
    print("带伞")
else:
    print("不带伞")
```

多个分支用 `elif`（else if 的缩写）：

```python
score = 85

if score >= 90:
    grade = "优秀"
elif score >= 80:
    grade = "良好"      # 85 命中这里，后面就不再判断了
elif score >= 60:
    grade = "及格"
else:
    grade = "不及格"

print(grade)   # 良好
```

> **执行特点**：if/elif 是"从上往下逐个检查，命中一个就执行并结束"。所以顺序很重要 —— 把严格条件放前面。如果把 `score >= 60` 写在最前面，85 分也会被判断成"及格"，后面的分支永远走不到。

### 什么是"真"，什么是"假"

if 后面不一定写比较表达式，Python 会自己判断"这个值算不算真"：

```python
# 这些都视为 False（假）
if "": ...        # 空字符串
if 0: ...         # 数字 0
if []: ...        # 空列表
if {}: ...        # 空字典
if None: ...      # None

# 其他非空的都视为 True
if "abc": print("真")
if [1, 2]: print("真")
```

所以判断列表有没有数据，不用写 `if len(data) > 0:`，直接：

```python
data = [85, 92]
if data:                    # 列表非空 → 真
    print("有数据，开始处理")
```

### 组合条件：and / or / not

```python
age = 25
has_id = True

if age >= 18 and has_id:       # 两个都满足
    print("可以进入")

if age < 18 or not has_id:     # 任意一个满足
    print("禁止进入")
```

> **优先级**：`not` > `and` > `or`。拿不准就加括号，可读性永远正确率优先。

## 2. for 循环：把一堆事情挨个做一遍

### for 的本质：遍历

`for` 不是"循环 N 次"的语法糖，它的本质是**逐个取出**集合里的每个元素：

```python
names = ["张三", "李四", "王五"]

for name in names:
    print(f"你好，{name}")
```

循环体执行了 3 次，每次 `name` 自动换成下一个元素。

### range：快速生成数字序列

想循环指定次数，用 `range` 配合：

```python
range(5)          # 0, 1, 2, 3, 4        只给结尾
range(1, 5)       # 1, 2, 3, 4           给开头和结尾
range(0, 10, 2)   # 0, 2, 4, 6, 8        加步长
```

> **又是含头不含尾**。`range(1, 5)` 不含 5。这个规则和字符串切片一模一样，Python 有意设计成统一的。

```python
for i in range(3):
    print(f"第 {i + 1} 次练习")   # i 从 0 开始，所以打印时 +1
```

### enumerate：索引和值我都要

```python
names = ["张三", "李四", "王五"]

for i, name in enumerate(names):
    print(f"第 {i + 1} 位同学：{name}")
```

> **踩坑**：新手常写 `for i in range(len(names)): print(names[i])` —— 能用，但不优雅。`enumerate` 就是为此而生的。

### break 和 continue：循环的"刹车"和"跳过"

场景：在一批文件里找到目标文件就停止；遇到坏数据跳过继续处理下一个。

```python
files = ["a.txt", "b.txt", "target.txt", "c.txt"]

for f in files:
    if f == "target.txt":
        print("找到了！")
        break            # break：立即结束整个循环
    print(f"检查 {f}")
# 输出：检查 a.txt / 检查 b.txt / 找到了！（c.txt 不会被检查）
```

```python
for f in files:
    if f.startswith("b"):
        continue         # continue：跳过本次，直接进入下一轮
    print(f"处理 {f}")
```

## 3. while 循环：条件驱动的重复

`for` 适合"遍历已知的一堆东西"，`while` 适合"满足某个条件就一直做"：

```python
# 场景：模拟登录，最多试 3 次
tries = 0
while tries < 3:
    pwd = input("密码：")
    if pwd == "123456":
        print("登录成功")
        break
    tries += 1
    print(f"密码错误，已尝试 {tries} 次")
else:
    print("3 次机会用完，账号锁定")   # while-else：正常结束（没被 break）时执行
```

> **怎么选？** 循环次数确定（遍历列表、固定次数）用 for；次数不确定（直到条件满足）用 while。两种都能写的话优先 for，更不易出错。

## 4. 推导式：把循环浓缩成一行

推导式是 Python 的招牌写法。先看"进化过程"，理解它为什么这么设计：

```python
# 需求：把 1~10 每个数字平方，存进列表

# 第一阶段：标准循环写法
squares = []
for i in range(1, 11):
    squares.append(i ** 2)

# 第二阶段：推导式（同样的意思，一行搞定）
squares = [i ** 2 for i in range(1, 11)]
```

读法技巧：**先读中间的表达式，再读后面的 for** —— "i 的平方，对每个 1~10 的 i"。

加条件筛选：

```python
# 只要偶数的平方
evens = [i ** 2 for i in range(1, 11) if i % 2 == 0]
```

> **什么时候别用推导式？** 一行超过一屏、逻辑超过两层判断时，推导式会变成"读不懂的炫技"。回到普通循环，可读性优先。

字典和集合也有推导式：

```python
{name: len(name) for name in ["ab", "abc"]}   # {'ab': 2, 'abc': 3}
```

## 5. 缩进：Python 的"面子工程"其实是语法

Python 不用 `{}` 表示代码块，**靠缩进（通常 4 个空格）划分层级**：

```python
if score >= 60:
    print("及格")      # 属于 if 的内部（缩进 4 空格）
    print("祝贺你")    # 也属于 if
print("结束")          # 回到顶层，无论是否及格都执行
```

常见错误：

```python
if score >= 60:
print("及格")
# ❌ IndentationError: expected an indented block —— 该缩进没缩进
```

> 混用 Tab 和空格会导致莫名报错。在编辑器里统一用 4 个空格（大多数编辑器按 Tab 自动转成 4 空格）。

## 6. 常见错误速查

| 错误信息 | 原因 | 解决 |
| --- | --- | --- |
| `SyntaxError: invalid syntax` | if 后忘了冒号 | `if score >= 60:` |
| `IndentationError` | 缩进不对/混用 Tab 空格 | 统一 4 空格 |
| 分支永远不执行 | 条件顺序反了 | 严格条件放前面 |
| 死循环 | while 条件永远为真 | 检查循环体里有没有改变条件的语句 |

## 7. 练习题

**练习 1（FizzBuzz）**：输出 1~100，3 的倍数输出 "Fizz"，5 的倍数输出 "Buzz"，同时是 3 和 5 的倍数输出 "FizzBuzz"，其他输出数字本身。

<details><summary>参考答案</summary>

```python
for i in range(1, 101):
    if i % 15 == 0:        # 先判断最严格的组合条件
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)
```

</details>

**练习 2**：用推导式从 1~50 中选出所有能被 7 整除的数。

<details><summary>参考答案</summary>

```python
result = [i for i in range(1, 51) if i % 7 == 0]
print(result)   # [7, 14, 21, 28, 35, 42, 49]
```

</details>

**练习 3**：猜数字游戏 —— 程序心里想着一个 1~100 的数字，玩家反复猜，提示"大了/小了"，猜中为止并统计次数。

<details><summary>参考答案</summary>

```python
import random

secret = random.randint(1, 100)
count = 0
while True:
    guess = int(input("猜一个数："))
    count += 1
    if guess < secret:
        print("小了")
    elif guess > secret:
        print("大了")
    else:
        print(f"猜对了！共猜了 {count} 次")
        break
```

</details>

## 小结

- if/elif 按顺序判断，**严格条件放前面**
- 空值（`""` `0` `[]` `{}` `None`）都视为 False，可以直接 `if data:`
- 遍历已知集合用 for；条件驱动用 while；`range` 和切片一样含头不含尾
- break 结束整个循环，continue 跳过本轮
- 推导式是好工具，但**可读性永远优先**
- 缩进是语法的一部分，统一 4 空格
