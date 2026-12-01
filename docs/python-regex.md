# 正则表达式

> 正则表达式（Regular Expression）是"用一串符号描述文本模式"的技术。自动化中常用于日志分析、接口数据提取、表单校验。面试也常问"会不会正则"。

## 1. 先看一个真实的痛点

从日志里找出所有 IP 地址：

```
[INFO] user login from 192.168.1.100
[ERROR] connection failed to 10.0.0.1
[INFO] user logout from 192.168.1.100
```

用普通的字符串处理（split、find）也能做，但代码又臭又长，还容易漏。正则表达式一行搞定：

```python
import re

log = """
[INFO] user login from 192.168.1.100
[ERROR] connection failed to 10.0.0.1
[INFO] user logout from 192.168.1.100
"""

ips = re.findall(r"\d+\.\d+\.\d+\.\d+", log)
print(ips)    # ['192.168.1.100', '10.0.0.1', '192.168.1.100']
```

这就是正则：**用模式描述"我要找什么样的文本"，一次匹配所有**。

## 2. 基本符号：一步步看

### `\d` 匹配数字（0-9）

```python
import re

re.findall(r"\d", "a1b2c3")        # ['1', '2', '3']
re.findall(r"\d+", "a1b22c333")    # ['1', '22', '333'] —— + 表示连续一个或多个
```

### `+` 表示"前面的字符出现 1 次或多次"

`\d+` 就是"一个或多个连续数字"，也就是"找数字串"。

### `.` 匹配任意字符（除了换行）

```python
re.findall(r"a.c", "abc aac a1c")    # ['abc', 'aac', 'a1c']
```

### `*` 表示"前面的字符出现 0 次或多次"

```python
re.findall(r"ab*c", "ac abc abbc")   # ['ac', 'abc', 'abbc']
```

### `[]` 字符集合

```python
re.findall(r"[abc]", "abc def")      # ['a', 'b', 'c']
re.findall(r"[0-9]", "a1b2")         # ['1', '2'] —— 等价于 \d
re.findall(r"[a-z]", "abc DEF")      # ['a', 'b', 'c'] —— 小写字母
re.findall(r"[^abc]", "abc def")     # [' ', 'd', 'e', 'f'] —— ^ 表示"除了"
```

### 常用符号速查

| 符号 | 含义 | 示例 |
| --- | --- | --- |
| `\d` | 数字 | `\d` 匹配 0-9 |
| `\w` | 字母/数字/下划线 | `\w` 匹配 a-z, A-Z, 0-9, _ |
| `\s` | 空白字符 | 空格、Tab、换行 |
| `.` | 任意字符（除换行） | `.` 匹配任何字符 |
| `+` | 1 次或多次 | `a+` 匹配 a, aa, aaa |
| `*` | 0 次或多次 | `a*` 匹配 "", a, aa |
| `?` | 0 次或 1 次 | `colou?r` 匹配 color, colour |
| `{n}` | 恰好 n 次 | `\d{3}` 匹配 3 位数字 |
| `{n,m}` | n 到 m 次 | `\d{3,5}` 匹配 3 到 5 位 |
| `^` | 开头（或 [] 内的"非"） | `^a` 行首 a |
| `$` | 结尾 | `a$` 行尾 a |
| `\|` | 或 | `cat\|dog` 匹配 cat 或 dog |
| `()` | 分组 | `(ab)+` 匹配 ab, abab |
| `\` | 转义 | `\.` 匹配真正的点 |

## 3. 四大常用函数

### `re.findall`：找出所有匹配，返回列表

```python
import re

re.findall(r"\d+", "有1个苹果和23个香蕉")
# ['1', '23']
```

### `re.search`：找第一个匹配，返回 Match 对象

```python
m = re.search(r"\d+", "有1个苹果和23个香蕉")
if m:
    print(m.group())    # 1
    print(m.start())    # 1（起始位置）
```

### `re.match`：从开头匹配（很少用）

```python
m = re.match(r"\d+", "123abc")     # 匹配成功
m = re.match(r"\d+", "abc123")     # None —— 开头不是数字
```

> **区别**：`match` 只从字符串开头开始匹配，`search` 找第一个出现的。一般用 search 就行。

### `re.sub`：替换

```python
text = "电话号码是138-1234-5678"
result = re.sub(r"\d", "*", text)
print(result)    # 电话号码是***-****-****
```

### `re.compile`：预编译（重复使用同一个模式时用）

```python
pattern = re.compile(r"\d+")
print(pattern.findall("a1b2"))      # ['1', '2']
print(pattern.findall("x99y88"))    # ['99', '88']
```

如果同一个正则要用很多次，预编译能提速。

## 4. 分组：提取需要的部分

用 `()` 把模式分组，可以分别提取：

```python
import re

log = "192.168.1.100 - user login"

m = re.search(r"(\d+\.\d+\.\d+\.\d+) - (\w+) (\w+)", log)
if m:
    print(m.group(1))    # 192.168.1.100
    print(m.group(2))    # user
    print(m.group(3))    # login
    print(m.groups())    # ('192.168.1.100', 'user', 'login')
```

接口测试中提取 token 常用这个：

```python
resp_text = '{"token":"abc123","expires":3600}'
m = re.search(r'"token":"(.*?)"', resp_text)
token = m.group(1)
print(token)    # abc123
```

> `.*?` 是"非贪婪匹配"：匹配尽可能少，到第一个 `"` 就停。不加 `?` 会变成贪婪匹配，匹配到最后一个 `"`。

## 5. 贪婪 vs 非贪婪：一个容易踩的坑

```python
text = "a123b456c"

# 贪婪（默认）：匹配尽可能多的数字
m = re.search(r"\d+", text)
print(m.group())    # 123 —— 已经到 b 了

# 非贪婪（加 ?）：匹配尽可能少
m = re.search(r"\d+?", text)
print(m.group())    # 1 —— 只匹配了 1 个数字就停
```

> **经验**：提取引号内容用 `.*?`（非贪婪），匹配数字用 `\d+`（贪婪）。

## 6. 实战：从日志中提取关键信息

```python
import re

log = """
2026-01-15 10:30:01 [INFO] user login from 192.168.1.100
2026-01-15 10:30:05 [ERROR] database connection failed
2026-01-15 10:30:10 [INFO] user logout from 192.168.1.100
"""

# 提取所有 ERROR 行及其时间
pattern = r"(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[ERROR\] (.+)"
matches = re.findall(pattern, log)
for match in matches:
    time, msg = match
    print(f"时间:{time}, 错误:{msg}")

# 输出：
# 时间:2026-01-15 10:30:05, 错误:database connection failed
```

## 7. 实战：接口响应中提取数据

```python
import re

resp = '{"code":200,"data":{"token":"eyJhbGc...","user_id":123}}'

# 提取 token（用 .*? 非贪婪匹配）
token = re.search(r'"token":"(.*?)"', resp).group(1)

# 提取 user_id（用 \d+ 贪婪匹配）
user_id = re.search(r'"user_id":(\d+)', resp).group(1)

print(f"token:{token}, user_id:{user_id}")
```

> **注意**：提取 JSON 最好用 `json.loads()`，正则只在数据不是标准 JSON 时才用。

## 8. 面试高频问答

**Q：什么是正则表达式？**

用一串符号描述文本模式，用于字符串匹配、提取、替换。

**Q：`\d+` 和 `\d+?` 的区别？**

`\d+` 是贪婪匹配，匹配尽可能多的数字；`\d+?` 是非贪婪，匹配尽可能少。

**Q：`match` 和 `search` 的区别？**

`match` 只从开头匹配，`search` 在整个字符串找第一个匹配。

**Q：findall 返回什么？**

返回所有匹配的列表。如果模式里有分组，返回元组列表。

## 9. 练习题

**练习 1**：从字符串 `"订单号:ORD123456, 金额:99.9元"` 中提取订单号和金额。

<details><summary>参考答案</summary>

```python
import re

text = "订单号:ORD123456, 金额:99.9元"
order = re.search(r"订单号:(\w+)", text).group(1)
amount = re.search(r"金额:([\d.]+)", text).group(1)
print(order, amount)    # ORD123456 99.9
```

</details>

**练习 2**：把日志中所有 IP 地址替换为 `[IP]` 隐藏。

<details><summary>参考答案</summary>

```python
import re

log = "user login from 192.168.1.100, then from 10.0.0.1"
result = re.sub(r"\d+\.\d+\.\d+\.\d+", "[IP]", log)
print(result)    # user login from [IP], then from [IP]
```

</details>

**练习 3**：从 `"user_id=123&token=abc&expires=3600"` 中提取所有键值对，返回字典。

<details><summary>参考答案</summary>

```python
import re

text = "user_id=123&token=abc&expires=3600"
pairs = re.findall(r"(\w+)=(\w+)", text)
result = dict(pairs)
print(result)    # {'user_id': '123', 'token': 'abc', 'expires': '3600'}
```

</details>

## 小结

- 正则 = 用符号描述文本模式，一次匹配所有
- `\d` 数字、`\w` 字母数字下划线、`+` 一到多次、`*` 零到多次、`?` 非贪婪
- `findall` 找所有、`search` 找第一个、`sub` 替换、`compile` 预编译
- `()` 分组提取；`.*?` 非贪婪匹配引号内容
- 实战：日志分析、接口数据提取
