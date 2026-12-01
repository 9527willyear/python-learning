# 函数与模块

## 定义函数

```python
def add(a, b):
    """两数相加并返回结果"""
    return a + b

result = add(3, 5)
print(result)       # 8
```

- `def` 定义，`return` 返回；没有 return 时函数返回 `None`
- 函数是自动化的积木：把重复的步骤封装起来，哪里需要调哪里

## 参数的各种形式

```python
# 默认参数
def greet(name, greeting="你好"):
    return f"{greeting}, {name}"

print(greet("张三"))            # 你好, 张三
print(greet("李四", "Hello"))   # Hello, 李四

# 关键字传参（顺序无关，可读性好）
print(greet(greeting="Hi", name="王五"))

# 不定长参数
def total(*nums):
    return sum(nums)

print(total(1, 2, 3, 4))        # 10
```

## lambda 匿名函数

适合一次性的小逻辑，常与 `sorted` / `map` / `filter` 配合：

```python
square = lambda x: x ** 2
print(square(5))                            # 25

users = [{"name": "张三", "age": 18}, {"name": "李四", "age": 30}]
users.sort(key=lambda u: u["age"])          # 按年龄排序
print(users)
```

## 常用内置函数

| 函数 | 作用 | 示例 |
| --- | --- | --- |
| `len()` | 长度 | `len("abc")` → 3 |
| `range()` | 生成序列 | `range(1, 5)` |
| `enumerate()` | 带索引遍历 | 见流程控制页 |
| `sorted()` | 排序（返回新列表） | `sorted([3,1,2])` |
| `map()` | 批量转换 | `list(map(str, [1,2]))` |
| `filter()` | 批量筛选 | `list(filter(lambda x: x>0, [-1,2]))` |
| `zip()` | 配对组合 | `list(zip("ab", [1,2]))` |
| `type()` | 查看类型 | `type(1)` |

## 模块与包

一个 `.py` 文件就是一个模块，用 `import` 引入：

```python
import os                     # 导入整个模块
print(os.getcwd())

from random import randint    # 只导入某个函数
print(randint(1, 100))

import json as js             # 起别名
```

## pip 安装第三方库

自动化要靠第三方库，统一用 pip 安装：

```bash
pip install requests           # 安装
pip list                       # 查看已安装
pip show requests              # 查看某个库详情
pip uninstall requests         # 卸载
```

::: tip 练习建议
写一个函数 `calc_avg(nums)`，接收一组数字返回平均值，要求处理空列表（返回 0）。然后用 `lambda` 配合 `filter` 从 1~100 中筛出所有 7 的倍数。
:::
