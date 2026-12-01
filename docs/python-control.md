# 流程控制

## if 条件判断

```python
score = 85

if score >= 90:
    print("优秀")
elif score >= 60:
    print("及格")      # 85 走这个分支
else:
    print("不及格")
```

判断真假时可以直接用对象：`if name:` 等价于 `if name != ""`，空字符串、0、空列表、None 都视为 False。

```python
age = 20
if 18 <= age < 60:      # Python 支持链式比较
    print("劳动年龄")
```

## for 循环

```python
# 遍历列表
fruits = ["apple", "banana", "cherry"]
for fruit in fruits:
    print(fruit)

# 遍历指定次数
for i in range(5):      # 0~4
    print(i)

# 同时拿索引和值
for i, fruit in enumerate(fruits):
    print(i, fruit)

# 遍历字典
for key, value in {"a": 1, "b": 2}.items():
    print(key, value)
```

## while 循环

```python
count = 0
while count < 5:
    print(count)
    count += 1
```

## break 与 continue

```python
for i in range(10):
    if i == 3:
        continue        # 跳过本次循环
    if i == 7:
        break           # 结束整个循环
    print(i)            # 输出 0 1 2 4 5 6
```

## 推导式（Python 特色写法）

一行代码生成列表，自动化脚本里非常常用：

```python
# 普通写法
squares = []
for i in range(10):
    squares.append(i * i)

# 推导式写法（等价，更简洁）
squares = [i * i for i in range(10)]

# 带条件：筛选偶数
evens = [i for i in range(20) if i % 2 == 0]

# 字典推导式
name_len = {name: len(name) for name in ["ab", "abc"]}
```

## 三元表达式

```python
level = "VIP" if score >= 90 else "普通用户"
```

::: tip 练习建议
写一个 1~100 的 FizzBuzz：3 的倍数输出 "Fizz"，5 的倍数输出 "Buzz"，同时是输出 "FizzBuzz"。这是经典面试题，能帮你巩固 if + for + 取模 `%`。
:::
