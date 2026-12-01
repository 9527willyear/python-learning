# 变量与数据类型

> 这一章解决三个问题：变量到底是什么、数据有哪些"形状"、为什么 `a = b` 修改 b 有时会影响 a。

## 1. 变量：不是盒子，是标签

很多教材说"变量是一个装数据的盒子"。这个比喻会害了你，后面会踩坑。

更准确的理解是：**变量是给数据贴的便签**。看这个例子：

```python
name = "张三"
```

这句代码做了两件事：
1. 在内存里造了一个字符串 `"张三"`
2. 把便签 `name` 贴在了它上面

同一个数据可以同时贴多张便签：

```python
a = "hello"
b = a          # b 也贴在了同一个 "hello" 上，没有复制一份新的
print(a is b)  # True —— is 判断两个便签是不是贴在同一个东西上
```

> **为什么这很重要？** 后面学列表时，不理解"贴标签"和"复制"的区别，100% 会踩坑。先记住这个模型。

### 起名字的规矩

```python
user_name = "张三"    # ✅ 推荐：小写+下划线（蛇形命名）
UserName = "张三"     # ❌ 能运行，但不符合 Python 惯例
3name = "张三"        # ❌ 语法错误：不能以数字开头
user-name = "张三"    # ❌ 语法错误：减号会被当成运算
```

## 2. 数据的四种基本"形状"

程序处理的数据，本质上就这几种：

```python
name = "张三"        # str（字符串）—— 文字
age = 18             # int（整数）—— 没有小数点的数
price = 9.9          # float（浮点数）—— 有小数点的数
is_vip = True        # bool（布尔）—— 只有 True 和 False 两个值
```

用 `type()` 可以查看数据的形状：

```python
print(type(name))    # <class 'str'>
print(type(age))     # <class 'int'>
```

### 一个经典错误：输入的数字不是数字

```python
age = input("请输入年龄：")
print(age + 1)       # ❌ TypeError: can only concatenate str to str
```

**为什么报错？** `input()` 拿到的永远是字符串。你输入 `18`，程序拿到的是 `"18"`（两个字符），不是数字 18。字符串 + 数字，Python 不知道怎么算，于是报错。

**怎么办？** 需要"类型转换"—— 把字符串转成数字：

```python
age = input("请输入年龄：")
age = int(age)       # 把字符串 "18" 转成整数 18
print(age + 1)       # 19
```

常用的转换函数：`int()`、`float()`、`str()`、`bool()`。

> **踩坑记录**：接口自动化中，接口返回的 `"123"`（带引号）是字符串，直接和数据库里的数字 123 比较会判不相等。这就是 `resp.json()["id"] == 123` 明明看着一样却断言失败的原因之一。

## 3. 字符串：文本处理的瑞士军刀

### 为什么叫"字符串"？

因为它是一串字符 —— `"hello"` 就是 h、e、l、l、o 五个字符串在一起。这带来一个超能力：**可以按位置取字符**（索引和切片）。

```python
s = "Python"
print(s[0])      # P     —— 索引从 0 开始数，第 1 个字符是索引 0
print(s[-1])     # n     —— 负数索引从末尾倒数，-1 是最后一个
print(s[0:3])    # Pyt   —— 切片：取 [0, 3) 区间，含头不含尾
print(s[:3])     # Pyt   —— 开头省略表示从 0 开始
print(s[3:])     # hon   —— 结尾省略表示到末尾
```

> **含头不含尾**是切片最容易记错的地方。记法：切片长度 = 尾 - 头，`s[0:3]` 长度 3，正好是 3 个字符。

### 常用方法（每个都配了"什么时候用"）

```python
s = "  Hello Python  "

s.strip()                 # 'Hello Python'   去掉首尾空格 —— 处理用户输入、爬取的数据
s.lower()                 # '  hello python  ' 全小写 —— 不区分大小写比较时用
s.replace("Python", "Java")  # 替换内容 —— 批量改文本
"2026-01-15".split("-")   # ['2026', '01', '15'] 按分隔符切开 —— 解析日志、日期
",".join(["a", "b", "c"]) # 'a,b,c'   用逗号连接 —— 拼 SQL、生成 CSV
"abc123".isdigit()        # False     判断是否纯数字 —— 校验输入
```

### f-string：拼字符串的终极方案

拼接字符串的方式在 Python 里经历了三代进化：

```python
name = "张三"
score = 95

# 第一代：加号拼接（麻烦，数字还得转 str）
print("姓名:" + name + ",成绩:" + str(score))

# 第二代：format（稍好）
print("姓名:{},成绩:{}".format(name, score))

# 第三代：f-string（最直观，推荐）—— f 开头，{} 里直接放变量甚至表达式
print(f"姓名:{name},成绩:{score}")
print(f"明年年龄:{18 + 1}")          # {} 里可以放任何表达式
print(f"价格:{9.9:.2f}")             # :.2f 表示保留两位小数
```

> **记忆点**：看到代码里字符串前有个 `f`，就知道里面 `{}` 会被替换成变量的值。

## 4. 列表：有序的收纳盒

列表用来装"一串数据"，比如一个班级的成绩、一批待处理的文件名。

```python
scores = [85, 92, 78, 95, 60]
```

### 增删改查

```python
scores.append(70)       # 增：尾部添加 → [85, 92, 78, 95, 60, 70]
scores.insert(0, 100)   # 增：指定位置插入 → [100, 85, 92, ...]
scores[0] = 99          # 改：通过索引赋值
scores.remove(78)       # 删：按"内容"删除第一个匹配项
del scores[0]           # 删：按"索引"删除
popped = scores.pop()   # 删：弹出最后一个并返回它
print(95 in scores)     # 查：是否包含 → True
print(scores.index(92)) # 查：找内容的索引位置
```

> `remove` 和 `del/pop` 的区别：remove 按**内容**删（"把 78 删掉"），del/pop 按**位置**删（"把第 3 个删掉"）。面试常问。

### 排序与遍历

```python
scores.sort()                    # 原地排序（修改原列表）
new_scores = sorted(scores)      # 返回新列表（原列表不动）
for s in scores:
    print(s)                     # 逐个遍历
```

### ⚠️ 最大的坑：赋值的陷阱

还记得开头的"便签"模型吗？列表是它的高发区：

```python
a = [1, 2, 3]
b = a            # b 只是贴在了同一个列表上！
b.append(4)
print(a)         # [1, 2, 3, 4] —— 改 b 居然影响了 a！
```

因为 `b = a` 没有复制列表，两个变量贴在**同一个**列表上。想要真正复制一份：

```python
a = [1, 2, 3]
b = a.copy()     # 或者 b = a[:]
b.append(4)
print(a)         # [1, 2, 3] —— 这次互不影响
```

> 这也是函数传参时"莫名其妙被修改"的根源。遇到灵异 bug，先查引用。

## 5. 字典：键值对的"通讯录"

字典解决"根据名字查信息"的问题，就像通讯录：查"张三"→ 得到他的电话。

```python
user = {"name": "张三", "age": 18, "city": "北京"}
```

### 基本操作

```python
print(user["name"])              # 张三 —— 按键取值
user["age"] = 20                 # 修改
user["phone"] = "138xxxx"        # 新增：对不存在的键赋值即可
del user["city"]                 # 删除键值对

print(user.get("phone"))         # 安全取值：键不存在返回 None，不报错
print(user.get("email", "无"))   # 带默认值："无"
```

> `user["email"]` 直接取不存在的键会报 `KeyError`。接口测试中解析响应 JSON 时，用 `.get()` 可以避免因为接口偶尔少返回字段导致脚本崩溃。

### 遍历的三种姿势

```python
for key in user:                  # 遍历键
    print(key)

for key, value in user.items():   # 键值都要（最常用）
    print(f"{key} = {value}")

for value in user.values():       # 只要值
    print(value)
```

## 6. 元组和集合：两个"特殊队员"

```python
point = (10, 20)      # 元组：创建后不能修改的列表
# point[0] = 99       # ❌ TypeError
```

元组的"不可修改"是优点：当作字典的键、函数返回多个值时用它，保证数据不会被意外改动。

```python
tags = {"python", "测试", "python"}   # 集合：自动去重 → {'python', '测试'}
nums = list(set([1, 2, 2, 3]))        # 经典去重技巧：先转集合再转回列表
```

## 7. 进阶补充：其他类型与面试细节

核心八种类型（str、int、float、bool、list、tuple、dict、set）之外，还有几个"小而重要"的知识点，面试经常从这里出题。

### None：表示"什么都没有"

```python
result = None       # 空值，表示"没有结果"
```

**`== None` vs `is None`（面试高频）**：判断是不是 None，要用 `is`，不要用 `==`：

```python
result = None
print(result is None)       # True —— 推荐写法
print(result == None)       # True —— 能跑但不推荐
```

为什么？因为某些对象的 `==` 可能被改写（`__eq__`），用 `== None` 可能误判；`is` 判断的是"是不是同一个对象"，而 None 全局只有一个，用 `is` 永远正确。

> **实战**：接口返回 JSON 里的 `null` 被 `json.loads()` 解析后就是 Python 的 `None`。断言时 `assert resp.json()["field"] is None` 判断字段为空。

### bool 是 int 的"孩子"（面试题常客）

```python
print(True == 1)        # True
print(False == 0)       # True
print(True + True)      # 2 —— bool 可以直接当数字算！
```

bool 类型继承自 int，所以 `True` 就是 1、`False` 就是 0。这解释了为什么 `True == 1` 成立。

### float 精度陷阱：`0.1 + 0.2` 不等于 `0.3`

```python
print(0.1 + 0.2)        # 0.30000000000000004 —— 不是 0.3！
print(0.1 + 0.2 == 0.3) # False
```

**原因**：浮点数在计算机里用二进制存储，0.1 和 0.2 无法精确表示，累加后有微小误差。

**怎么比较浮点数？** 不要直接 `==`，要判断"差值足够小"：

```python
import math
print(math.isclose(0.1 + 0.2, 0.3))    # True —— 正确姿势
```

> **测试实战**：断言接口返回的金额时，用 `math.isclose` 或 `round` 比较，不要直接 `==`。

### bytes：二进制数据

```python
data = b"hello"              # 字节串，用于文件二进制读写、网络传输
text = data.decode("utf-8")  # bytes → str（解码）
raw = text.encode("utf-8")   # str → bytes（编码）
```

读写图片、网络收发数据时用 bytes。和"编码"那一章呼应：encode 是把文字翻译成字节，decode 是把字节翻译回文字。

### frozenset 和 complex：认识即可

```python
fs = frozenset([1, 2, 3])    # 不可修改的集合（类似 tuple 之于 list）
c = 3 + 4j                   # 复数，科学计算才用
```

### isinstance vs type()：类型判断的正确姿势

```python
print(type(True) == bool)          # True —— 精确判断类型
print(isinstance(True, int))       # True —— bool 是 int 子类，也算 int！
```

- `type(x) == T`：判断 x 的类型**恰好**是 T
- `isinstance(x, T)`：判断 x 是 T **或 T 的子类**（更灵活，推荐）

> **实战**：`isinstance` 更常用，比如 `isinstance(data, (list, tuple))` 判断"是列表或元组"（可以传多个类型）。

### 完整类型清单速查

| 分类 | 类型 | 可变性 |
| --- | --- | --- |
| 数字 | int、float、bool（int 子类）、complex | 不可变 |
| 文本 | str | 不可变 |
| 空值 | NoneType（None） | — |
| 二进制 | bytes（不可变）、bytearray（可变） | 混合 |
| 序列 | list（可变）、tuple（不可变） | 混合 |
| 键值 | dict（可变） | 可变 |
| 集合 | set（可变）、frozenset（不可变） | 混合 |

## 8. 练习题

**练习 1**：用户输入出生年份，计算今年多少岁（假设今年 2026 年）。

<details><summary>参考答案</summary>

```python
year = int(input("出生年份："))
print(f"今年 {2026 - year} 岁")
```

</details>

**练习 2**：给定 `s = "hello world python"`，输出每个单词的首字母大写版本：`Hello World Python`。

<details><summary>参考答案</summary>

```python
s = "hello world python"
words = s.split()                     # ['hello', 'world', 'python']
result = " ".join([w.capitalize() for w in words])
print(result)
```

</details>

**练习 3**：有列表 `nums = [1, 2, 2, 3, 3, 3]`，统计每个数字出现的次数，用字典输出 `{1: 1, 2: 2, 3: 3}`。

<details><summary>参考答案</summary>

```python
nums = [1, 2, 2, 3, 3, 3]
count = {}
for n in nums:
    count[n] = count.get(n, 0) + 1    # get 取不到就给 0，再 +1
print(count)
```

</details>

## 小结

- 变量是**贴标签**不是装盒子，`a is b` 判断是否同一个对象
- 四种基本类型：str、int、float、bool；`input()` 拿到的永远是 str
- 字符串索引从 0 开始，切片**含头不含尾**
- 列表 `=` 赋值是引用，复制要用 `.copy()`
- 字典 `.get()` 是防止 `KeyError` 的利器
- 判断 None 用 `is None`；bool 是 int 子类（`True == 1`）
- 浮点数比较用 `math.isclose`，不要直接 `==`（`0.1 + 0.2 != 0.3`）
