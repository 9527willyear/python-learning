# 日志模块 logging

> 不能只会 print。测试框架需要专业的日志系统：分级记录、输出到文件、按格式输出。这一章学会 Python 内置的 `logging` 模块。

## 1. 为什么 print 不够用

print 调试很爽，但生产环境/框架里不够用，因为 print 有几个致命缺陷：

- 没有**级别**区分：INFO（普通信息）、WARNING（警告）、ERROR（错误）混在一起，日志一多就找不到重点
- 没有**格式**：没有日期、文件名、行号，出问题不知道是谁报的
- 输出**只能到控制台**：想同时写文件、发邮件，得自己手动写代码
- **无法关闭**：生产环境想关掉调试日志，得挨个注释 print

`logging` 模块解决这些问题：**分级 + 格式化 + 多目标输出 + 可开关**。

## 2. 最简单的 logging：分级输出

```python
import logging

logging.debug("调试信息")       # DEBUG 级别（最低）
logging.info("普通信息")        # INFO 级别
logging.warning("警告信息")     # WARNING 级别（默认显示）
logging.error("错误信息")       # ERROR 级别
logging.critical("严重错误")    # CRITICAL 级别（最高）
```

运行后你会看到：

```
WARNING:root:警告信息
ERROR:root:错误信息
CRITICAL:root:严重错误
```

**注意**：DEBUG 和 INFO 没显示！因为 logging 默认只显示 WARNING 及以上级别。这就是为什么 print 能看到的东西，logging 看不到 —— 级别不够。

### 设置级别：显示所有日志

```python
import logging

logging.basicConfig(level=logging.DEBUG)

logging.debug("现在能看到了")
logging.info("这个也能看到")
```

## 3. 级别体系：像学校的年级

```
DEBUG < INFO < WARNING < ERROR < CRITICAL
```

设置 `level=logging.WARNING` 表示"只显示 WARNING 及以上"，低级别的（DEBUG、INFO）被过滤掉。

**经验**：
- 开发调试：`level=logging.DEBUG` 全显示
- 测试环境：`level=logging.INFO` 显示信息及以上
- 生产环境：`level=logging.WARNING` 只显示警告和错误

## 4. 格式化：给日志加"前缀"

默认日志只有"级别:模块:内容"，加上时间、文件名、行号才有用：

```python
import logging

logging.basicConfig(
    level=logging.DEBUG,
    format="%(asctime)s - %(filename)s:%(lineno)d - %(levelname)s - %(message)s"
)

logging.info("用户登录")
```

输出：

```
2026-01-15 10:30:01,123 - test.py:5 - INFO - 用户登录
```

常用格式字段：

| 字段 | 含义 |
| --- | --- |
| `%(asctime)s` | 时间 |
| `%(filename)s` | 文件名 |
| `%(lineno)d` | 行号 |
| `%(levelname)s` | 级别 |
| `%(message)s` | 日志内容 |
| `%(funcName)s` | 函数名 |

## 5. 输出到文件：FileHandler

默认输出到控制台。想同时写文件，用 `FileHandler`：

```python
import logging

logging.basicConfig(
    level=logging.DEBUG,
    format="%(asctime)s - %(levelname)s - %(message)s",
    filename="test.log",        # 输出到文件
    filemode="a"                # a 追加，w 覆盖（默认 a）
)

logging.info("这行日志写进了 test.log")
```

## 6. 同时输出到控制台和文件

用 `Handler`（处理器）可以配置多个输出目标：

```python
import logging

logger = logging.getLogger("my_test")
logger.setLevel(logging.DEBUG)

# 控制台处理器
console = logging.StreamHandler()
console.setLevel(logging.INFO)          # 控制台只显示 INFO 及以上

# 文件处理器
file = logging.FileHandler("test.log")
file.setLevel(logging.DEBUG)            # 文件记录所有日志

# 格式器
formatter = logging.Formatter(
    "%(asctime)s - %(levelname)s - %(message)s"
)
console.setFormatter(formatter)
file.setFormatter(formatter)

# 把处理器挂到 logger 上
logger.addHandler(console)
logger.addHandler(file)

logger.debug("调试信息")
logger.info("普通信息")
logger.warning("警告")
```

> **类比**：logger 是"广播站"，Handler 是"喇叭"，可以挂多个喇叭同时广播到不同地方（控制台、文件、邮件等）。

## 7. 实战：给自动化框架加日志

```python
import logging
import os
from datetime import datetime

def setup_logger():
    """配置 logger，输出到文件"""
    if not os.path.exists("logs"):
        os.makedirs("logs")
    
    log_file = f"logs/test_{datetime.now().strftime('%Y%m%d_%H%M%S')}.log"
    
    logger = logging.getLogger("autotest")
    logger.setLevel(logging.DEBUG)
    
    # 文件：记录所有
    fh = logging.FileHandler(log_file, encoding="utf-8")
    fh.setLevel(logging.DEBUG)
    
    # 控制台：只显示 WARNING 以上
    ch = logging.StreamHandler()
    ch.setLevel(logging.WARNING)
    
    formatter = logging.Formatter(
        "%(asctime)s [%(levelname)s] %(filename)s:%(lineno)d - %(message)s"
    )
    fh.setFormatter(formatter)
    ch.setFormatter(formatter)
    
    logger.addHandler(fh)
    logger.addHandler(ch)
    return logger

# 使用
logger = setup_logger()
logger.info("测试开始")
try:
    # ... 测试代码
    pass
except Exception as e:
    logger.error(f"测试失败: {e}")
logger.info("测试结束")
```

好处：
- 每次测试生成一个独立日志文件（按时间命名）
- 文件里记录所有 DEBUG 信息，方便事后排查
- 控制台只显示警告和错误，不被刷屏

## 8. 常见错误：为什么我的日志重复了

```python
logging.basicConfig(filename="test.log")
logging.info("第一条")
logging.basicConfig(filename="test.log")     # 再次配置
logging.info("第二条")
```

你会发现第二条日志**没有写进文件**。因为 `basicConfig` 只能调用一次，第二次被忽略。

**正确做法**：用 `getLogger()` 创建 logger，重复配置 handler：

```python
logger = logging.getLogger("test")
logger.setLevel(logging.DEBUG)

# 每次都重新添加 handler（或者确保只配置一次）
fh = logging.FileHandler("test.log")
logger.addHandler(fh)
```

> **经验**：`basicConfig` 是"一次性配置"，适合简单脚本；框架用 `getLogger` + Handler 灵活配置。

## 9. logging vs print 总结

| | print | logging |
| --- | --- | --- |
| 级别 | 无 | DEBUG/INFO/WARNING/ERROR/CRITICAL |
| 格式 | 无 | 可定制（时间、文件、行号） |
| 输出 | 控制台 | 控制台 + 文件 + 邮件 + ... |
| 可关闭 | 否（得注释） | 是（改级别即可） |
| 适用 | 快速调试 | 框架/生产环境 |

> **原则**：简单脚本用 print，框架/生产用 logging。

## 10. 练习题

**练习 1**：配置一个 logger，输出格式为"时间 - 级别 - 内容"，同时输出到控制台和文件 `app.log`。

<details><summary>参考答案</summary>

```python
import logging

logger = logging.getLogger("app")
logger.setLevel(logging.DEBUG)

fh = logging.FileHandler("app.log", encoding="utf-8")
ch = logging.StreamHandler()

formatter = logging.Formatter("%(asctime)s - %(levelname)s - %(message)s")
fh.setFormatter(formatter)
ch.setFormatter(formatter)

logger.addHandler(fh)
logger.addHandler(ch)

logger.info("测试日志")
```

</details>

**练习 2**：写一个函数 `log_test(func)` 装饰器，在函数执行前后记录日志。

<details><summary>参考答案</summary>

```python
import logging
import functools

logging.basicConfig(level=logging.DEBUG)

def log_test(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        logging.info(f"开始执行 {func.__name__}")
        result = func(*args, **kwargs)
        logging.info(f"结束执行 {func.__name__}")
        return result
    return wrapper

@log_test
def task():
    print("干活中")

task()
```

</details>

**练习 3**：写一个测试函数，故意让它失败，用 logging 记录失败信息到文件。

<details><summary>参考答案</summary>

```python
import logging

logger = logging.getLogger("test")
logger.setLevel(logging.DEBUG)
fh = logging.FileHandler("test.log", encoding="utf-8")
formatter = logging.Formatter("%(asctime)s - %(levelname)s - %(message)s")
fh.setFormatter(formatter)
logger.addHandler(fh)

def test_div():
    logger.info("测试开始")
    try:
        result = 1 / 0
    except ZeroDivisionError as e:
        logger.error(f"测试失败: {e}")
        raise
    logger.info("测试结束")

test_div()
```

</details>

## 小结

- logging 分级：DEBUG < INFO < WARNING < ERROR < CRITICAL
- 默认只显示 WARNING 及以上，用 `basicConfig(level=...)` 调整
- 格式化加时间、文件名、行号，方便排查
- FileHandler 输出到文件，StreamHandler 输出到控制台
- 框架用 `getLogger` + Handler 灵活配置；简单脚本用 `basicConfig` 一次性配置
