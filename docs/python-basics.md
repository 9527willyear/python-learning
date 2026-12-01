# 变量与数据类型

## 变量

Python 变量不需要声明类型，直接赋值即可创建：

```python
name = "张三"      # 字符串 str
age = 18           # 整数 int
price = 9.9        # 浮点数 float
is_vip = True      # 布尔 bool
nothing = None     # 空值 NoneType
```

命名规则：字母/数字/下划线组成，不能以数字开头，区分大小写。惯例用**小写加下划线**（`user_name`）。

## 常用数据类型速查

| 类型 | 示例 | 特点 |
| --- | --- | --- |
| `str` 字符串 | `"hello"` | 文本，可用 `' '` 或 `" "` |
| `int` 整数 | `42` | 无小数点 |
| `float` 浮点数 | `3.14` | 小数 |
| `bool` 布尔 | `True / False` | 注意首字母大写 |
| `list` 列表 | `[1, 2, 3]` | 有序、可修改 |
| `tuple` 元组 | `(1, 2)` | 有序、不可修改 |
| `dict` 字典 | `{"name": "张三"}` | 键值对 |
| `set` 集合 | `{1, 2, 3}` | 无序、自动去重 |

用 `type()` 查看类型，用 `int()` `str()` `float()` 转换类型：

```python
num = "123"
print(int(num) + 1)      # 124
print(type(num))         # <class 'str'>
```

## 字符串常用操作

```python
s = "Hello Python"
print(s.lower())          # hello python
print(s.upper())          # HELLO PYTHON
print(s.replace("Python", "World"))   # Hello World
print("a,b,c".split(","))             # ['a', 'b', 'c']
print("-".join(["a", "b"]))           # a-b
print(f"长度是 {len(s)}")              # f-string 格式化（推荐）
```

## 列表常用操作

```python
nums = [3, 1, 2]
nums.append(4)        # 尾部添加 → [3, 1, 2, 4]
nums.sort()           # 排序 → [1, 2, 3, 4]
nums.remove(2)        # 删除元素 2
print(nums[0])        # 索引取值（从 0 开始）→ 1
print(nums[-1])       # 倒数第一个 → 4
print(len(nums))      # 长度
```

## 字典常用操作

```python
user = {"name": "张三", "age": 18}
print(user["name"])           # 张三
user["age"] = 20              # 修改
user["city"] = "北京"          # 新增
print(user.get("phone", "无"))  # 取不到返回默认值
for k, v in user.items():
    print(k, v)
```

::: warning 常见坑
- 除法 `/` 永远返回 float：`10 / 2 = 5.0`，整除用 `//`
- `==` 比较内容，`is` 比较是否是同一个对象，初学用 `==` 即可
- 列表用 `=` 赋值是引用，复制要用 `list.copy()` 或 `[:]`
:::
