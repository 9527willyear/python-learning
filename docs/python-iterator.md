# 迭代器与生成器

> 面试高频："生成器和列表有什么区别？""讲讲 `yield`"。这一章用直觉讲透这两个概念。

## 1. 先看一个真实的痛点

假设要处理 100 万条日志，找出含 "ERROR" 的行：

```python
# 错误思路：全部读进列表
lines = []
with open("big.log") as f:
    for line in f:
        lines.append(line)      # 100万行全存进内存，可能卡死

for line in lines:
    if "ERROR" in line:
        print(line)
```

问题：100 万行全部装进列表，占用大量内存。但如果只想要含 ERROR 的行，其实不需要一次性全读完。

**生成器解决的就是这个问题：不一次性造出所有数据，而是"要一个给一个"**，省内存。

## 2. 迭代器：逐个取数据的"流水线"

先理解"迭代"这个词：就是"一个一个地取"。

```python
nums = [1, 2, 3]

# for 循环背后的真相：
it = iter(nums)        # 把列表变成迭代器
print(next(it))        # 1  —— 取一个
print(next(it))        # 2  —— 再取一个
print(next(it))        # 3
print(next(it))        # ❌ StopIteration —— 取完了报错
```

`for` 循环就是 Python 帮你做的 `iter + next` 循环：

```python
for n in nums:     # 等价于：iter() → next() → next() → ... 直到 StopIteration
    print(n)
```

**列表 vs 迭代器的关键区别**：
- 列表：所有数据**已经造好**放在那里，可以随时取
- 迭代器：数据**按需现造**，取一个造一个，取完就没了

> **类比**：列表是"自助餐"，所有菜都摆好了；迭代器是"现点现做"，你要一道它才做一道。

## 3. 生成器：用函数造迭代器

生成器是用函数写迭代器的简便方式，关键字是 `yield`。

```python
def my_range(n):
    i = 0
    while i < n:
        yield i        # 遇到 yield 暂停，返回 i，下次从这里继续
        i += 1

for num in my_range(3):
    print(num)         # 0 / 1 / 2
```

**`yield` 的执行流程**（面试常考）：

1. 第一次 `next()`：执行到第一个 `yield`，返回 0，**函数暂停**（记住当前状态）
2. 第二次 `next()`：从暂停处继续，`i` 变成 1，再次遇到 `yield`，返回 1
3. 直到函数结束，抛 `StopIteration`

> **类比**：`yield` 是"暂停键"。`return` 是"结束"，`yield` 是"暂停并记住进度"。

## 4. 生成器表达式：一行造生成器

还记得列表推导式吗？把 `[]` 换成 `()` 就是生成器：

```python
# 列表推导式：立刻造出所有数据（占内存）
squares = [i ** 2 for i in range(1000000)]       # 立刻造 100 万个数

# 生成器表达式：不造数据，要的时候才算
squares_gen = (i ** 2 for i in range(1000000))   # 只占一个对象的内存

# 用法一样，但内存完全不同
for s in squares_gen:
    if s > 100:
        break
    print(s)
```

> **什么时候用生成器**：数据量大、不需要同时用所有数据（处理一次就丢）、或者数据是"无限"的（比如无限序列）。

## 5. 生成器实战：逐行处理大文件

```python
def read_lines(path):
    """逐行读取，不一次性读进内存"""
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            yield line.strip()

# 找含 ERROR 的行，遇到就处理
for line in read_lines("big.log"):
    if "ERROR" in line:
        print(line)
```

对比一次性读法：这个版本无论文件多大，内存占用都是**一行**的量。

## 6. 生成器实战：无限序列

```python
def infinite_counter():
    """无限递增的计数器，永远取之不尽"""
    n = 0
    while True:
        yield n
        n += 1

counter = infinite_counter()
print(next(counter))    # 0
print(next(counter))    # 1
print(next(counter))    # 2
# 想要几个取几个，永远不会 StopIteration
```

列表做不到这件事 —— 你永远造不出一个"无限长的列表"。

## 7. 面试高频问答

**Q：生成器和列表的区别？**

| | 列表 | 生成器 |
|---|---|---|
| 内存 | 一次性占满 | 按需计算，只占一个对象 |
| 取值方式 | 索引/遍历 | 只能 `next()` 或遍历 |
| 能否重复用 | 能 | 不能（用完即废弃） |
| 速度 | 快（数据已存在） | 慢（现算） |

**Q：yield 和 return 的区别？**

`return` 结束函数，返回一个值；`yield` 暂停函数，记住进度，下次从这里继续。一个函数可以有多个 `yield`，但 `return` 执行就结束了。

**Q：生成器能转成列表吗？**

能：`list(gen)` 会把生成器"取空"变成一个列表。但这样就失去了生成器省内存的意义。

## 8. 自动化中的应用：分页接口

接口测试常遇到"分页拉数据"，一页一页请求：

```python
def fetch_all_users():
    """生成器：逐页拉取用户，不一次性存内存"""
    page = 1
    while True:
        resp = requests.get(f"https://api.example.com/users?page={page}")
        users = resp.json()["data"]
        if not users:           # 没有数据了
            return
        for user in users:
            yield user
        page += 1

# 遍历所有用户，边拉边处理
for user in fetch_all_users():
    process(user)
```

好处：处理到一半中断也只处理了一部分数据，不会因为一次性拉全部数据而内存爆炸。

## 9. 练习题

**练习 1**：写一个生成器函数 `fibonacci()`，生成斐波那契数列（1, 1, 2, 3, 5, 8...），要求输出前 10 个。

<details><summary>参考答案</summary>

```python
def fibonacci():
    a, b = 1, 1
    while True:
        yield a
        a, b = b, a + b

fib = fibonacci()
for _ in range(10):
    print(next(fib))    # 1 1 2 3 5 8 13 21 34 55
```

</details>

**练习 2**：写一个生成器函数 `even_numbers(n)`，生成 0 到 n 之间的所有偶数，然后用生成器表达式实现同样功能。

<details><summary>参考答案</summary>

```python
def even_numbers(n):
    for i in range(n):
        if i % 2 == 0:
            yield i

# 生成器表达式版本
even_gen = (i for i in range(20) if i % 2 == 0)

print(list(even_numbers(20)))
print(list(even_gen))
```

</details>

**练习 3**：写一个生成器 `chunk_list(lst, size)`，把列表按 size 分组，逐组返回。比如 `[1,2,3,4,5]` size=2 → `[1,2]`、`[3,4]`、`[5]`。

<details><summary>参考答案</summary>

```python
def chunk_list(lst, size):
    for i in range(0, len(lst), size):
        yield lst[i:i + size]

for chunk in chunk_list([1, 2, 3, 4, 5], 2):
    print(chunk)
# [1, 2] / [3, 4] / [5]
```

</details>

## 小结

- 列表是"自助餐"（一次全造好），生成器是"现点现做"（要一个算一个）
- `yield` 是暂停键，记住进度下次继续
- 生成器表达式 `(i for i in ...)` 是列表推导式的省内存版
- 生成器省内存、适合大数据；但不能重复使用（用完即废弃）
- 面试高频：生成器 vs 列表、yield vs return 的区别
