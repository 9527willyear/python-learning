# 文件与目录批处理

三个模块分工：`os` 管系统交互，`shutil` 管复制/移动/删除，`pathlib` 提供现代的路径写法（推荐）。

## os 常用操作

```python
import os

print(os.getcwd())                    # 当前工作目录
print(os.listdir("."))                # 列出目录内容
os.makedirs("output/2026/01", exist_ok=True)   # 递归创建目录
print(os.path.exists("test.txt"))     # 是否存在
print(os.path.join("a", "b.txt"))     # 拼接路径（自动处理 / 和 \）
```

## pathlib：更优雅的写法

```python
from pathlib import Path

p = Path("download")
print(p.exists())                     # 是否存在
print(p.is_dir())                     # 是否目录

# 查找所有 .txt 文件（** 递归子目录）
for txt in p.glob("**/*.txt"):
    print(txt.name, txt.stat().st_size, "字节")

# 读文件也可以直接用 Path
content = Path("notes.txt").read_text(encoding="utf-8")
Path("copy.txt").write_text(content, encoding="utf-8")
```

## shutil：复制、移动、删除

```python
import shutil

shutil.copy("a.txt", "backup/a.txt")          # 复制文件
shutil.copytree("dir1", "dir2")               # 复制整个目录
shutil.move("a.txt", "archive/a.txt")         # 移动/重命名
shutil.rmtree("old_dir")                      # 删除整个目录（慎用！）
```

## 实战 1：按扩展名整理文件夹

把一堆杂乱的文件按类型归类到子文件夹：

```python
from pathlib import Path
import shutil

folder = Path("杂乱文件夹")
for f in folder.iterdir():
    if f.is_file():
        ext = f.suffix.lower() or "无扩展名"
        target_dir = folder / ext
        target_dir.mkdir(exist_ok=True)
        shutil.move(str(f), str(target_dir / f.name))
        print(f"{f.name} -> {ext}/")
```

## 实战 2：批量查找大文件

找出目录里超过 10MB 的文件：

```python
from pathlib import Path

LIMIT = 10 * 1024 * 1024   # 10MB
for f in Path(".").glob("**/*"):
    if f.is_file() and f.stat().st_size > LIMIT:
        size_mb = f.stat().st_size / 1024 / 1024
        print(f"{f}  {size_mb:.1f} MB")
```

## 实战 3：定期备份

```python
import shutil
import datetime

today = datetime.date.today().strftime("%Y%m%d")
shutil.copytree("重要数据", f"backup/重要数据_{today}")
print(f"已备份到 backup/重要数据_{today}")
```

::: warning 安全提醒
- `shutil.rmtree()` 和 `os.remove()` 删除后**不进回收站**，无法恢复，先打印确认再执行
- 批量操作建议先在测试文件夹里跑一遍验证效果
:::
