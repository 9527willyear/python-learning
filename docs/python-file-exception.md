# 文件与异常处理

## 读写文本文件

```python
# 写文件（覆盖）
with open("test.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")

# 追加
with open("test.txt", "a", encoding="utf-8") as f:
    f.write("追加一行\n")

# 读取全部
with open("test.txt", "r", encoding="utf-8") as f:
    content = f.read()
    print(content)

# 按行读取（处理大文件推荐）
with open("test.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

**要点：**
- 始终加 `encoding="utf-8"`，否则中文在 Windows 上容易乱码
- `with` 语句会自动关闭文件，比手动 `f.close()` 安全

## 读写 JSON

JSON 是自动化测试中最常用的数据格式：

```python
import json

data = {"name": "张三", "age": 18, "tags": ["vip", "active"]}

# 写入文件
with open("user.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

# 从文件读取
with open("user.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)
    print(loaded["name"])       # 张三

# 字符串互转（接口测试常用）
text = json.dumps(data, ensure_ascii=False)   # 对象 → JSON字符串
obj = json.loads(text)                        # JSON字符串 → 对象
```

::: warning `ensure_ascii=False`
不加这个参数，中文会被转成 `\u4f60\u597d` 这样的转义符。写入中文文件、打印接口响应时都要加。
:::

## 异常处理

程序出错不可怕，可怕的是测试脚本一报错就全部中断。用 `try/except` 兜住：

```python
try:
    num = int(input("请输入数字: "))
    print(100 / num)
except ValueError:
    print("输入的不是数字")
except ZeroDivisionError:
    print("不能除以 0")
except Exception as e:          # 兜底，捕获其他所有异常
    print(f"发生未知错误: {e}")
finally:
    print("无论是否出错都会执行")
```

在自动化测试中的典型用法 —— 让失败的操作不中断后续步骤：

```python
try:
    driver.find_element("id", "login-btn").click()
except Exception as e:
    print(f"点击失败，截图留证: {e}")
    driver.save_screenshot("error.png")
```

## 常用标准库速览

| 模块 | 用途 | 示例 |
| --- | --- | --- |
| `os` | 系统交互、路径 | `os.getcwd()` |
| `shutil` | 文件复制移动 | 见文件批处理页 |
| `pathlib` | 现代路径操作 | 见文件批处理页 |
| `json` | JSON 处理 | 见上文 |
| `time` / `datetime` | 时间 | `time.time()` |
| `random` | 随机数 | `random.randint(1,10)` |
| `re` | 正则表达式 | `re.findall()` |

::: tip 练习建议
写一个脚本：读取一个 `.txt` 文件的每一行，统计出现次数最多的单词并输出。文件不存在时友好提示而不是崩溃（异常处理）。
:::
