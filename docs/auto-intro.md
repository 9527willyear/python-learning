# 自动化能做什么

Python 自动化的核心思想：**让程序替人做重复性工作**。凡是"有明确规则、重复多次"的事，都适合自动化。

## 常见应用场景

| 场景 | 用到的库 | 示例 |
| --- | --- | --- |
| 批量处理文件 | `os` / `shutil` / `pathlib` | 批量重命名、按类型整理文件夹 |
| 处理 Excel/CSV | `openpyxl` / `pandas` | 报表合并、数据统计 |
| 定时执行 | `schedule` / Windows 任务计划 | 每天自动备份、定时打卡 |
| 发送邮件 | `smtplib` | 定时发送日报、告警通知 |
| 网页操作 | `selenium` | 自动测试、抢券、数据采集 |
| 调用接口 | `requests` | 接口测试、数据拉取 |
| 操作手机 App | `appium` | APP 自动化测试 |

## 自动化脚本的基本套路

几乎所有自动化脚本都是这个骨架：

```python
# 1. 准备数据/配置
# 2. 循环处理每一条
# 3. 异常处理兜底
# 4. 输出结果或日志

import datetime

def main():
    items = ["任务A", "任务B", "任务C"]      # 1. 数据
    for item in items:                        # 2. 循环
        try:
            do_something(item)                # 3. 处理
            print(f"[{now()}] {item} 完成")
        except Exception as e:
            print(f"[{now()}] {item} 失败: {e}")

def now():
    return datetime.datetime.now().strftime("%H:%M:%S")

def do_something(item):
    pass  # 具体逻辑

if __name__ == "__main__":
    main()
```

::: tip `if __name__ == "__main__":`
这行的意思是"只有直接运行本文件时才执行 main()"，被别的文件 import 时不执行。几乎所有 Python 脚本的入口都会写它。
:::

## 第一个自动化小项目：批量重命名

目标：把 `download` 文件夹里所有 `.png` 图片重命名为 `img_001.png` 格式：

```python
import os

folder = "download"
count = 1
for filename in os.listdir(folder):
    if filename.endswith(".png"):
        new_name = f"img_{count:03d}.png"      # 001 三位数补零
        os.rename(os.path.join(folder, filename),
                  os.path.join(folder, new_name))
        count += 1
        print(f"{filename} -> {new_name}")
print(f"完成，共处理 {count - 1} 个文件")
```

接下来三页分别深入：文件批处理、Excel、定时任务与邮件。
