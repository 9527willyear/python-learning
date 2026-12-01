# Excel 自动化

办公自动化的刚需：读写 Excel。两个主流库 —— `openpyxl` 专注 `.xlsx`，`pandas` 擅长批量数据分析。

```bash
pip install openpyxl pandas
```

## openpyxl：读写 Excel

```python
from openpyxl import Workbook, load_workbook

# ---------- 创建并写入 ----------
wb = Workbook()
ws = wb.active                    # 默认工作表
ws.title = "成绩表"

# 写单元格
ws["A1"] = "姓名"
ws["B1"] = "成绩"
ws.append(["张三", 90])           # append 追加整行
ws.append(["李四", 85])

wb.save("成绩.xlsx")

# ---------- 读取 ----------
wb = load_workbook("成绩.xlsx")
ws = wb["成绩表"]

for row in ws.iter_rows(min_row=2, values_only=True):
    name, score = row
    print(name, score)

print(ws.max_row, ws.max_column)  # 行数列数
```

## openpyxl 常用操作速查

| 操作 | 写法 |
| --- | --- |
| 读单元格 | `ws["A1"].value` |
| 写单元格 | `ws["A1"] = "内容"` |
| 遍历行 | `ws.iter_rows(values_only=True)` |
| 新建工作表 | `wb.create_sheet("表2")` |
| 合并单元格 | `ws.merge_cells("A1:C1")` |
| 设置列宽 | `ws.column_dimensions["A"].width = 20` |

## pandas：批量数据分析

处理成百上千行数据时，pandas 比 openpyxl 快且简洁：

```python
import pandas as pd

# 读取 Excel / CSV
df = pd.read_excel("成绩.xlsx")
# df = pd.read_csv("data.csv")

print(df.head())                    # 前 5 行
print(df["成绩"].mean())            # 平均分
print(df[df["成绩"] >= 90])         # 筛选 90 分以上

# 排序 + 导出
top = df.sort_values("成绩", ascending=False)
top.to_excel("排名.xlsx", index=False)

# 分组统计（按班级求平均）
result = df.groupby("班级")["成绩"].mean()
result.to_excel("班级统计.xlsx")
```

## 实战：合并多个报表

把 folder 里所有 `.xlsx` 合并成一张总表：

```python
import pandas as pd
from pathlib import Path

all_data = []
for f in Path("报表").glob("*.xlsx"):
    df = pd.read_excel(f)
    df["来源文件"] = f.name          # 加一列标记来源
    all_data.append(df)

result = pd.concat(all_data, ignore_index=True)
result.to_excel("合并结果.xlsx", index=False)
print(f"合并完成，共 {len(result)} 行")
```

::: tip 选型建议
- 只是填几个格子、改格式 → `openpyxl`
- 要筛选、统计、合并大量数据 → `pandas`
- 两个可以混用，不冲突
:::
