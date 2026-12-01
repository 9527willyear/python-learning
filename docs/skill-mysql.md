# MySQL 数据库基础

> 测试岗位的硬技能：接口数据存在数据库里，测试要会查数据做断言。这一页按"从建表到复杂查询"的完整路线讲透 SQL，学完能应对工作中 95% 的查询场景和面试 SQL 题。

## 1. 先建立概念：数据库、表、行、列

数据库就是"结构化的 Excel 文件柜"：

- **数据库（Database）**：一个文件柜，比如 `shop_db`
- **表（Table）**：柜子里的一个文件夹，比如 `users` 表，对应一张 Excel 表
- **列（Column / 字段）**：表的列头，比如 `name`、`age`，有固定的数据类型
- **行（Row / 记录）**：一行数据，比如一个用户

**关系型**的意思是：多张表之间可以通过"共同的列"关联（比如 `orders.user_id` 关联 `users.id`），这就是后面 JOIN 的基础。

## 2. 数据类型：建表前先选对"格子类型"

| 类型 | 用途 | 示例 |
| --- | --- | --- |
| `INT` | 整数 | 年龄、数量 |
| `BIGINT` | 大整数 | 订单号、ID |
| `VARCHAR(n)` | 变长字符串 | 姓名、标题（最常用） |
| `TEXT` | 长文本 | 文章内容 |
| `DECIMAL(m,n)` | 精确小数 | 金额（**不要用 FLOAT 存金额！**） |
| `DATE` | 日期 | `2026-01-15` |
| `DATETIME` | 日期时间 | `2026-01-15 10:30:00` |
| `TIMESTAMP` | 时间戳 | 自动记录更新时间 |

> **面试点**：金额为什么用 DECIMAL 不用 FLOAT？和 Python 的 `0.1+0.2` 一个道理 —— FLOAT 是近似值会丢精度，DECIMAL 是精确值。

## 3. 建表与约束：给数据立规矩

```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,   -- 主键，自动递增
    name VARCHAR(50) NOT NULL,           -- 不能为空
    age INT DEFAULT 18,                  -- 默认值 18
    email VARCHAR(100) UNIQUE,           -- 唯一，不允许重复
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP  -- 默认当前时间
);
```

五种常用约束（面试常问）：

| 约束 | 作用 | 记忆 |
| --- | --- | --- |
| `PRIMARY KEY` | 主键：唯一标识一行，不能空不能重复 | 身份证号 |
| `NOT NULL` | 不能为空 | 必填字段 |
| `UNIQUE` | 不能重复（可以是 NULL） | 手机号、邮箱 |
| `DEFAULT` | 不给值时用默认值 | 默认状态 |
| `FOREIGN KEY` | 外键：关联另一张表的主键 | 订单属于用户 |

```sql
-- 外键示例：orders 表的 user_id 必须是 users 表里存在的 id
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    amount DECIMAL(10,2),
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

> **外键的意义**：数据库帮你保证"订单的用户必须是真实存在的用户"，防止脏数据。删用户时如果有订单关联，数据库会阻止（保护数据一致性）。

## 4. 增删改：写操作三兄弟

```sql
-- 增：INSERT
INSERT INTO users (name, age) VALUES ('张三', 25);
INSERT INTO users (name, age) VALUES ('李四', 30), ('王五', 22);   -- 一次插多行

-- 改：UPDATE（⚠️ 必须带 WHERE，否则全表遭殃）
UPDATE users SET age = 26 WHERE name = '张三';
UPDATE users SET age = age + 1 WHERE age < 30;    -- 可以在原值上计算

-- 删：DELETE（⚠️ 必须带 WHERE）
DELETE FROM users WHERE name = '李四';
```

> **面试高频：DELETE / TRUNCATE / DROP 的区别**
> - `DELETE`：删数据（可加 WHERE 删部分），可回滚，表还在
> - `TRUNCATE`：清空整张表，不能加 WHERE，不可回滚，速度快
> - `DROP`：连表结构一起删，表没了

## 5. SELECT 的完整骨架：一句话记住执行顺序

SELECT 是 SQL 的灵魂，完整语法链：

```sql
SELECT 列名, 聚合函数
FROM 表名
WHERE 行级过滤条件
GROUP BY 分组列
HAVING 分组后过滤条件
ORDER BY 排序列
LIMIT 条数;
```

**执行顺序**（面试必考）：`FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`

> **为什么要知道执行顺序？** 它解释了很多"为什么报错"：比如 WHERE 里不能用 SELECT 起的别名（因为 WHERE 执行时 SELECT 还没执行）。

## 6. WHERE 条件大全

```sql
-- 比较运算
SELECT * FROM users WHERE age > 18;
SELECT * FROM users WHERE age >= 18 AND age <= 30;
SELECT * FROM users WHERE name != '张三';      -- != 不等于（也可写 <>）

-- 范围与集合
SELECT * FROM users WHERE age BETWEEN 18 AND 30;      -- 18~30 之间（含两端）
SELECT * FROM users WHERE city IN ('北京', '上海');    -- 在集合中
SELECT * FROM users WHERE city NOT IN ('北京');        -- 不在集合中

-- 模糊查询 LIKE（通配符：% 任意多个字符，_ 一个字符）
SELECT * FROM users WHERE name LIKE '张%';     -- 张开头（张三、张伟）
SELECT * FROM users WHERE name LIKE '%三';     -- 三结尾
SELECT * FROM users WHERE name LIKE '%三%';    -- 包含"三"
SELECT * FROM users WHERE name LIKE '_三';     -- 两个字，第二个是"三"

-- NULL 判断（⚠️ 高频坑：NULL 不能用 =）
SELECT * FROM users WHERE email IS NULL;       -- 正确
SELECT * FROM users WHERE email IS NOT NULL;   -- 不为空
-- SELECT * FROM users WHERE email = NULL;     -- ❌ 永远查不到！NULL 表示"未知"，用 IS
```

> **坑：NULL 的三连问**（面试经典）：`= NULL` 永远返回未知（查不到），要用 `IS NULL`；`NULL = NULL` 也是未知；聚合函数 COUNT(email) 会忽略 NULL 行。

## 7. 聚合函数与分组：报表的核心

```sql
-- 五个聚合函数
SELECT COUNT(*) FROM users;            -- 总行数
SELECT COUNT(email) FROM users;        -- email 不为 NULL 的行数（忽略 NULL）
SELECT SUM(amount) FROM orders;        -- 求和
SELECT AVG(age) FROM users;            -- 平均
SELECT MAX(age), MIN(age) FROM users;  -- 最大最小

-- COUNT(*) vs COUNT(列) vs COUNT(DISTINCT 列)
SELECT COUNT(DISTINCT city) FROM users;   -- 有多少个不同的城市
```

### GROUP BY：按组统计

```sql
-- 每个城市有多少人
SELECT city, COUNT(*) AS cnt
FROM users
GROUP BY city;

-- 每个用户的订单总额（按金额降序）
SELECT user_id, SUM(amount) AS total
FROM orders
GROUP BY user_id
ORDER BY total DESC;
```

> **AS 别名**：给列起名字，`SUM(amount) AS total` 后可以直接用 `total` 引用，报表里必用。

### HAVING：分组之后再过滤

WHERE 过滤"行"，HAVING 过滤"组"：

```sql
-- 找订单总额超过 1000 的用户
SELECT user_id, SUM(amount) AS total
FROM orders
GROUP BY user_id
HAVING total > 1000;          -- WHERE 不能放在这里！因为分组前 total 还不存在
```

> **WHERE vs HAVING（面试高频）**：WHERE 在分组**之前**过滤行，HAVING 在分组**之后**过滤组。两个可以一起用：先 WHERE 筛行，再 GROUP BY 分组，再 HAVING 筛组。

## 8. 排序与分页

```sql
SELECT * FROM users ORDER BY age DESC;            -- 降序
SELECT * FROM users ORDER BY age ASC, name ASC;   -- 多列排序：先年龄再姓名

-- 分页（LIMIT 位置, 条数）—— 接口分页参数的原理
SELECT * FROM users LIMIT 0, 10;      -- 第 1 页：第 0~9 条
SELECT * FROM users LIMIT 10, 10;     -- 第 2 页：第 10~19 条
SELECT * FROM users LIMIT 5;          -- 只取前 5 条（等于 LIMIT 0,5）
```

> **面试点**：接口里的 `?page=2&size=10` 后端翻译成 `LIMIT (page-1)*size, size`。懂了 LIMIT 就懂了分页接口的断言方法。

## 9. JOIN：多表查询的五种姿势

假设两张表：

```
users 表:               orders 表:
id | name               id | user_id | amount
1  | 张三               1  | 1       | 100
2  | 李四               2  | 1       | 200
3  | 王五(无订单)        3  | 9       | 50(user_id=9不存在)
```

### INNER JOIN：只要两边都有的（交集）

```sql
SELECT u.name, o.amount
FROM users u
INNER JOIN orders o ON u.id = o.user_id;
-- 结果：张三100, 张三200（王五没订单被排除，orders里user_id=9的也被排除）
```

### LEFT JOIN：左表全保留，右表没有就补 NULL

```sql
SELECT u.name, o.amount
FROM users u
LEFT JOIN orders o ON u.id = o.user_id;
-- 结果：张三100, 张三200, 李四NULL, 王五NULL
```

> **经典用法**：查"没有下过单的用户" → `LEFT JOIN ... WHERE o.id IS NULL`

### RIGHT JOIN：右表全保留（LEFT 的镜像，实际用得少）

### 表别名：`u` 和 `o` 是什么

`FROM users u` 里的 `u` 是别名，避免写长表名，多表 JOIN 时必用。`u.name` 明确表示"users 表的 name"。

### UNION：纵向合并两个结果集

```sql
SELECT name FROM users WHERE age < 25
UNION
SELECT name FROM users WHERE city = '北京';   -- 合并并去重
-- UNION ALL：合并不去重（更快）
```

> **JOIN vs UNION（面试点）**：JOIN 是横向拼接列（多表关联），UNION 是纵向合并行（结果集叠加）。

## 10. 子查询：查询套查询

子查询就是"先查一步，用结果再查一步"：

```sql
-- 找年龄大于平均年龄的用户（WHERE 子查询）
SELECT * FROM users
WHERE age > (SELECT AVG(age) FROM users);

-- 找有订单的用户（IN 子查询）
SELECT * FROM users
WHERE id IN (SELECT user_id FROM orders);

-- 找没有订单的用户（NOT IN + ⚠️ NULL 坑）
SELECT * FROM users
WHERE id NOT IN (SELECT user_id FROM orders);
-- 如果 orders.user_id 有 NULL，NOT IN 会一行都查不到！用 NOT EXISTS 更安全

-- EXISTS：判断子查询是否有结果
SELECT * FROM users u
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);
```

> **NOT IN 的 NULL 坑（面试经典）**：子查询结果含 NULL 时，`NOT IN` 整体返回未知，一行都查不到。改用 `NOT EXISTS` 或 `LEFT JOIN ... IS NULL`。

## 11. 常用函数：处理数据的工具箱

### 字符串函数

```sql
SELECT UPPER(name) FROM users;             -- 转大写
SELECT LOWER(email) FROM users;            -- 转小写
SELECT CONCAT(name, '-', city) FROM users; -- 拼接：张三-北京
SELECT SUBSTRING(name, 1, 1) FROM users;   -- 截取：第一个字
SELECT LENGTH(name) FROM users;            -- 长度
SELECT TRIM(name) FROM users;              -- 去首尾空格
SELECT REPLACE(name, '三', '四') FROM users;
```

### 日期函数（测试查日志、查订单高频）

```sql
SELECT NOW();                            -- 当前时间
SELECT CURDATE();                        -- 当前日期
SELECT * FROM orders WHERE DATE(created_at) = '2026-01-15';   -- 提取日期部分比较
SELECT * FROM orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY);  -- 最近7天
SELECT DATE_FORMAT(created_at, '%Y-%m') FROM orders;           -- 格式化：2026-01
```

> **实战**：`WHERE DATE(created_at) = '2026-01-15'` 是查"某一天的数据"的标准写法 —— 因为 created_at 带时分秒，直接 `=` 比较不上。

### 条件函数：IF 和 CASE WHEN

```sql
-- IF：简单判断
SELECT name, IF(age >= 18, '成年', '未成年') AS category FROM users;

-- CASE WHEN：多条件分类（报表神器）
SELECT name,
    CASE
        WHEN age >= 60 THEN '老年'
        WHEN age >= 18 THEN '成年'
        ELSE '未成年'
    END AS category
FROM users;

-- 配合聚合：统计每个城市成年/未成年人数
SELECT city,
    SUM(CASE WHEN age >= 18 THEN 1 ELSE 0 END) AS adults,
    SUM(CASE WHEN age < 18 THEN 1 ELSE 0 END) AS minors
FROM users
GROUP BY city;
```

> **CASE WHEN + SUM 是"行转列"报表的万能套路**，面试让写 SQL 时经常考这个。

## 12. 索引：查询为什么快

索引是"给列建目录"，不用全表扫描：

```sql
CREATE INDEX idx_name ON users(name);     -- 给 name 建索引
```

**索引的直觉**：查"张三"时，没有索引要逐行翻 100 万行；有索引像查字典的拼音目录，直接定位。

**面试要点**：
- 索引不是越多越好：写操作（INSERT/UPDATE）会变慢，因为索引也要同步更新
- 哪些情况索引**会失效**：`LIKE '%张三'`（前导 %）、对索引列做函数/计算（`WHERE DATE(created_at)=...`）、类型隐式转换
- `EXPLAIN` 可以查看查询是否走了索引

## 13. 事务：要么全做，要么全不做

转账场景：A 扣 100，B 加 100。如果扣完钱系统崩了，B 没加上 —— 钱凭空消失了。事务解决这个：

```sql
START TRANSACTION;                    -- 开启事务
UPDATE accounts SET balance = balance - 100 WHERE id = 'A';
UPDATE accounts SET balance = balance + 100 WHERE id = 'B';
COMMIT;                               -- 提交：两个操作一起生效
-- 或 ROLLBACK;                       -- 回滚：全部撤销，像没发生过
```

**ACID 四个特性（面试必考）**：
- **原子性（Atomicity）**：要么全成功，要么全失败
- **一致性（Consistency）**：事务前后数据状态合法（总额不变）
- **隔离性（Isolation）**：并发事务互不干扰
- **持久性（Durability）**：提交后永久保存，断电也不丢

## 14. Python 操作 MySQL：pymysql

```bash
pip install pymysql
```

```python
import pymysql

conn = pymysql.connect(
    host="localhost",
    user="root",
    password="123456",
    database="test_db",
    charset="utf8mb4"
)

cursor = conn.cursor()

# 查询
cursor.execute("SELECT * FROM users WHERE age > %s", (18,))   # 参数化，防注入
rows = cursor.fetchall()
for row in rows:
    print(row)

# 用字典游标，结果更好读
cursor = conn.cursor(pymysql.cursors.DictCursor)
cursor.execute("SELECT * FROM users WHERE id = %s", (1,))
print(cursor.fetchone())    # {'id': 1, 'name': '张三', 'age': 25}

# 增删改必须 commit（这就是事务）
cursor.execute("INSERT INTO users (name, age) VALUES (%s, %s)", ("赵六", 28))
conn.commit()

cursor.close()
conn.close()
```

**关键认知**：`fetchall()` 只读取数据不需要 commit；INSERT/UPDATE/DELETE 必须 `conn.commit()` 才生效，否则默认回滚 —— 这就是 Python 层面的事务。

### 防 SQL 注入：永远不要字符串拼接

```python
# ❌ 危险：name 里带引号或恶意代码就完了
cursor.execute(f"SELECT * FROM users WHERE name = '{name}'")

# ✅ 安全：参数化查询，%s 是占位符
cursor.execute("SELECT * FROM users WHERE name = %s", (name,))
```

## 15. 实战：接口测试断言数据库

```python
import requests
import pymysql

def test_create_user():
    # 1. 调接口创建用户
    resp = requests.post("https://api.example.com/users",
                         json={"name": "测试用户", "age": 20})
    assert resp.status_code == 200
    user_id = resp.json()["id"]

    # 2. 查数据库验证（接口返回成功 ≠ 真的写入数据库）
    conn = pymysql.connect(host="localhost", user="root",
                           password="123456", database="test_db")
    cursor = conn.cursor(pymysql.cursors.DictCursor)
    cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
    row = cursor.fetchone()

    assert row is not None, "数据库没查到用户"
    assert row["name"] == "测试用户"
    assert row["age"] == 20

    # 3. 清理测试数据（保持环境干净）
    cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
    conn.commit()
    cursor.close()
    conn.close()
```

**测试用数据库的三大场景**：①断言数据一致性 ②测试前准备数据 ③测试后清理数据。

## 16. 综合练习（面试级 SQL 题）

给定两张表，写出查询：

```sql
users:  id, name, city, age
orders: id, user_id, amount, created_at
```

**练习 1**：查询每个城市的用户数，按人数降序，只显示人数大于 2 的城市。

<details><summary>参考答案</summary>

```sql
SELECT city, COUNT(*) AS cnt
FROM users
GROUP BY city
HAVING cnt > 2
ORDER BY cnt DESC;
```

</details>

**练习 2**：查询消费总额最高的前 3 个用户（含用户名）。

<details><summary>参考答案</summary>

```sql
SELECT u.name, SUM(o.amount) AS total
FROM users u
JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name
ORDER BY total DESC
LIMIT 3;
```

</details>

**练习 3**：查询没有下过单的用户。

<details><summary>参考答案</summary>

```sql
SELECT u.*
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE o.id IS NULL;
```

</details>

**练习 4**：查询 2026 年 1 月的订单总数和总金额。

<details><summary>参考答案</summary>

```sql
SELECT COUNT(*) AS order_count, SUM(amount) AS total_amount
FROM orders
WHERE DATE_FORMAT(created_at, '%Y-%m') = '2026-01';
```

</details>

**练习 5**：查询每个用户的订单数、总额、平均每单金额，并按"总额 > 500"和"总额 <= 500"分类显示。

<details><summary>参考答案</summary>

```sql
SELECT u.name,
    COUNT(o.id) AS order_count,
    SUM(o.amount) AS total,
    AVG(o.amount) AS avg_amount,
    CASE WHEN SUM(o.amount) > 500 THEN '大客户' ELSE '普通客户' END AS category
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name;
```

</details>

## 17. 面试高频问答

**Q：DELETE、TRUNCATE、DROP 的区别？**

DELETE 删数据可加 WHERE 可回滚；TRUNCATE 清空表不可回滚速度快；DROP 连表结构一起删。

**Q：WHERE 和 HAVING 的区别？**

WHERE 在分组前过滤行，HAVING 在分组后过滤组。执行顺序 FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY→LIMIT。

**Q：LEFT JOIN 和 INNER JOIN 的区别？**

INNER JOIN 只保留两边都匹配的行；LEFT JOIN 保留左表全部，右表没匹配补 NULL。

**Q：COUNT(*)、COUNT(列)、COUNT(DISTINCT 列) 的区别？**

COUNT(*) 数所有行；COUNT(列) 数该列不为 NULL 的行；COUNT(DISTINCT 列) 数去重后的值个数。

**Q：NULL 用 = 判断为什么查不到？**

NULL 表示"未知"，任何值和 NULL 比较结果都是未知（不是 true 也不是 false），要用 IS NULL / IS NOT NULL。

**Q：怎么优化慢查询？**

给 WHERE/JOIN 的列加索引；避免前导 % 的 LIKE；避免对索引列用函数；用 EXPLAIN 看执行计划。

**Q：什么是事务？ACID 是什么？**

事务是一组要么全成功要么全失败的操作。ACID：原子性、一致性、隔离性、持久性。

## 小结

- 建表选对类型：**金额用 DECIMAL，不用 FLOAT**；五种约束保数据干净
- SELECT 完整骨架执行顺序：FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY→LIMIT
- WHERE 大全：比较、BETWEEN、IN、LIKE、`IS NULL`（NULL 不能用 =）
- 聚合五函数 + GROUP BY + HAVING，报表核心；CASE WHEN 行转列是面试常客
- JOIN 看方向：INNER 交集、LEFT 左全保留；UNION 是纵向合并
- 子查询注意 `NOT IN` 的 NULL 坑，改用 `NOT EXISTS`
- 索引是目录，加速查询但拖慢写入；前导 % 和函数会让索引失效
- 事务 ACID：转账场景要么全做要么全不做
- Python 侧：pymysql 参数化防注入，增删改必须 commit
