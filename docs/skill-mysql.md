# MySQL 数据库基础

> 测试岗位的硬技能：接口数据存在数据库里，测试要会查数据做断言。面试必问"会不会 SQL"。

## 1. 数据库是什么：程序的数据仓库

程序运行需要存数据（用户、订单、日志），数据库就是专门存数据的系统。**MySQL** 是最流行的关系型数据库，用 **SQL**（结构化查询语言）操作。

**为什么测试要会数据库？**
- 接口返回的数据，要查数据库验证是否一致
- 测试前准备数据、测试后清理数据
- 排查 bug 时查日志、查数据状态

## 2. SQL 的四大基本操作：增删改查

### 查（SELECT）：最常用

```sql
-- 查整个表
SELECT * FROM users;

-- 查指定列
SELECT name, age FROM users;

-- 条件查询
SELECT * FROM users WHERE age > 18;

-- 模糊查询（like）
SELECT * FROM users WHERE name LIKE '张%';

-- 排序
SELECT * FROM users ORDER BY age DESC;

-- 限制数量（查前 10 条）
SELECT * FROM users LIMIT 10;

-- 统计
SELECT COUNT(*) FROM users;
SELECT AVG(age) FROM users;
```

> **接口测试中最常用**：`SELECT * FROM table WHERE 条件`，验证接口数据是否写入数据库。

### 增（INSERT）

```sql
INSERT INTO users (name, age) VALUES ('张三', 18);
```

### 改（UPDATE）

```sql
UPDATE users SET age = 20 WHERE name = '张三';
```

> **注意**：UPDATE 必须加 WHERE，否则全表都被改！

### 删（DELETE）

```sql
DELETE FROM users WHERE name = '张三';
```

> **注意**：DELETE 必须加 WHERE，否则全表清空！测试环境常用，生产环境慎用。

## 3. 表连接：JOIN 查询

数据分散在多张表，用 JOIN 关联查询：

```sql
-- users 表：id, name
-- orders 表：id, user_id, amount

SELECT u.name, o.amount
FROM users u
JOIN orders o ON u.id = o.user_id
WHERE o.amount > 100;
```

**JOIN 类型**：
- `INNER JOIN`（默认）：只保留两表都匹配的行
- `LEFT JOIN`：保留左表全部，右表没匹配则补 NULL

> **测试常用场景**：验证接口返回的用户信息，要查 users 表和 orders 表关联的结果。

## 4. Python 操作 MySQL：pymysql

```bash
pip install pymysql
```

```python
import pymysql

# 连接数据库
conn = pymysql.connect(
    host="localhost",
    user="root",
    password="123456",
    database="test_db",
    charset="utf8mb4"
)

cursor = conn.cursor()

# 查询
cursor.execute("SELECT * FROM users WHERE age > 18")
rows = cursor.fetchall()
for row in rows:
    print(row)    # 每行是一个元组

# 插入
cursor.execute("INSERT INTO users (name, age) VALUES ('李四', 25)")
conn.commit()       # 提交（增删改必须提交）

# 关闭
cursor.close()
conn.close()
```

**关键步骤**：连接 → 执行 SQL → 获取结果 → 提交（增删改）→ 关闭。

## 5. 实战：接口测试断言数据库

```python
import requests
import pymysql

def test_create_user():
    # 1. 调接口创建用户
    resp = requests.post("https://api.example.com/users",
                         json={"name": "测试用户", "age": 20})
    assert resp.status_code == 200
    user_id = resp.json()["id"]
    
    # 2. 查数据库验证
    conn = pymysql.connect(host="localhost", user="root", 
                          password="123456", database="test_db")
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
    row = cursor.fetchone()
    
    assert row is not None, "数据库没查到用户"
    assert row[1] == "测试用户"    # row[1] 是 name 列
    assert row[2] == 20            # row[2] 是 age 列
    
    cursor.close()
    conn.close()
```

**断言数据库的意义**：接口返回成功不代表真的写入数据库了，查库验证才是真断言。

## 6. 实战：测试数据准备

```python
import pymysql

def prepare_test_data():
    """测试前插入数据"""
    conn = pymysql.connect(...)
    cursor = conn.cursor()
    
    # 插入测试用户
    cursor.execute("INSERT INTO users (name, age) VALUES ('测试用户', 20)")
    conn.commit()
    
    user_id = cursor.lastrowid    # 获取刚插入的 id
    cursor.close()
    conn.close()
    return user_id

def cleanup_test_data(user_id):
    """测试后清理数据"""
    conn = pymysql.connect(...)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
    conn.commit()
    cursor.close()
    conn.close()
```

**原则**：测试前准备数据，测试后清理，保证环境干净，不影响下次测试。

## 7. 常用查询速查

```sql
-- 查询有多少个用户
SELECT COUNT(*) FROM users;

-- 查询年龄最大/最小
SELECT MAX(age), MIN(age) FROM users;

-- 分组统计（按城市统计人数）
SELECT city, COUNT(*) FROM users GROUP BY city;

-- 去重
SELECT DISTINCT city FROM users;

-- 多条件（and/or）
SELECT * FROM users WHERE age > 18 AND city = '北京';

-- 范围查询
SELECT * FROM users WHERE age BETWEEN 18 AND 30;
SELECT * FROM users WHERE id IN (1, 2, 3);
```

## 8. 面试高频问答

**Q：SQL 的增删改查怎么说？**

INSERT（增）、SELECT（查）、UPDATE（改）、DELETE（删）。测试最常用 SELECT。

**Q：DELETE 和 DROP 的区别？**

DELETE 删除表里的数据（表还在），DROP 删除整个表（表没了）。

**Q：怎么防止 SQL 注入？**

不要字符串拼接 SQL，用参数化查询：

```python
# ❌ 危险写法（SQL 注入风险）
cursor.execute(f"SELECT * FROM users WHERE name = '{name}'")

# ✅ 安全写法（参数化）
cursor.execute("SELECT * FROM users WHERE name = %s", (name,))
```

**Q：JOIN 的类型？**

INNER JOIN（交集）、LEFT JOIN（左表全保留）、RIGHT JOIN（右表全保留）。

## 9. 练习题

**练习 1**：写一个函数 `get_user_by_name(name)`，从数据库查询用户，返回字典格式。

<details><summary>参考答案</summary>

```python
import pymysql

def get_user_by_name(name):
    conn = pymysql.connect(host="localhost", user="root",
                          password="123456", database="test_db")
    cursor = conn.cursor(pymysql.cursors.DictCursor)    # 返回字典
    cursor.execute("SELECT * FROM users WHERE name = %s", (name,))
    user = cursor.fetchone()
    cursor.close()
    conn.close()
    return user

user = get_user_by_name("张三")
print(user)    # {'id': 1, 'name': '张三', 'age': 18}
```

</details>

**练习 2**：写一个 pytest 测试，先插入数据，调接口查询，断言接口返回和数据库一致，最后清理数据。

<details><summary>参考答案</summary>

```python
import pytest
import pymysql
import requests

@pytest.fixture
def db_conn():
    conn = pymysql.connect(host="localhost", user="root",
                          password="123456", database="test_db")
    yield conn
    conn.close()

def test_api_consistency(db_conn):
    # 准备数据
    cursor = db_conn.cursor()
    cursor.execute("INSERT INTO users (name, age) VALUES ('测试', 20)")
    db_conn.commit()
    user_id = cursor.lastrowid
    
    # 调接口
    resp = requests.get(f"https://api.example.com/users/{user_id}")
    api_data = resp.json()
    
    # 查数据库
    cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
    db_data = cursor.fetchone()
    
    # 断言一致
    assert api_data["name"] == db_data[1]
    assert api_data["age"] == db_data[2]
    
    # 清理
    cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
    db_conn.commit()
    cursor.close()
```

</details>

**练习 3**：用 SQL 查询 orders 表中金额大于 100 的订单数，按用户分组。

<details><summary>参考答案</summary>

```sql
SELECT user_id, COUNT(*) as order_count
FROM orders
WHERE amount > 100
GROUP BY user_id
ORDER BY order_count DESC;
```

</details>

## 小结

- MySQL 是关系型数据库，用 SQL 操作；测试要会查数据做断言
- 增（INSERT）、删（DELETE）、改（UPDATE）、查（SELECT）；增删改必须 WHERE
- Python 用 pymysql 操作数据库；增删改后要 commit
- 接口测试断言数据库：查库验证数据真的写入了
- 防 SQL 注入：参数化查询，不要字符串拼接
