# requests 快速上手

接口自动化就是：用代码模拟客户端给后端发请求，验证返回结果对不对。`requests` 是 Python 最常用的 HTTP 库。

```bash
pip install requests
```

## 一个最简单的例子

```python
import requests

resp = requests.get("https://httpbin.org/get")
print(resp.status_code)     # 200
print(resp.json())          # 响应内容（JSON 自动解析）
```

## 四种请求方法

```python
import requests

# GET：查询数据
requests.get("https://api.example.com/users")

# POST：提交/创建数据
requests.post("https://api.example.com/login", json={"user": "a"})

# PUT：更新数据
requests.put("https://api.example.com/users/1", json={"age": 20})

# DELETE：删除数据
requests.delete("https://api.example.com/users/1")
```

## 常用参数

```python
import requests

resp = requests.get(
    "https://httpbin.org/get",
    params={"page": 1, "size": 10},          # URL 查询参数 ?page=1&size=10
    headers={"Authorization": "Bearer token"},  # 请求头
    timeout=10                                # 超时时间（秒）
)

# POST 提交 JSON（接口测试最常见）
requests.post(url, json={"username": "a", "pwd": "123"})

# POST 提交表单
requests.post(url, data={"username": "a"})

# 上传文件
requests.post(url, files={"file": open("a.txt", "rb")})
```

## 响应对象速查

| 属性/方法 | 说明 |
| --- | --- |
| `resp.status_code` | 状态码（200、404、500…） |
| `resp.json()` | 解析 JSON 响应为 Python 对象 |
| `resp.text` | 响应原文（字符串） |
| `resp.headers` | 响应头 |
| `resp.elapsed.total_seconds()` | 请求耗时（秒） |
| `resp.cookies` | 响应 Cookie |

## 登录与保持会话（session）

很多接口要先登录拿到 token，后续请求带着 token：

```python
import requests

s = requests.Session()    # 会话对象，自动保持 Cookie

# 1. 登录
resp = s.post("https://api.example.com/login",
              json={"username": "test", "password": "123456"})
token = resp.json()["token"]

# 2. 把 token 放进会话的默认请求头
s.headers.update({"Authorization": f"Bearer {token}"})

# 3. 之后所有请求都自动带 token
profile = s.get("https://api.example.com/profile")
print(profile.json())
```

## 写断言：自动验证结果

```python
import requests

resp = requests.get("https://httpbin.org/status/200")
assert resp.status_code == 200, f"期望200，实际{resp.status_code}"

data = requests.get("https://httpbin.org/json").json()
assert data["slideshow"]["author"] == "Yours Truly"
```

测试网站推荐：[httpbin.org](https://httpbin.org)（专门给测试用的免费接口站点）。

## 实战：GET 接口断言脚本

```python
import requests

def test_get_user():
    resp = requests.get("https://httpbin.org/get", params={"id": 1})
    assert resp.status_code == 200
    body = resp.json()
    assert body["args"]["id"] == "1"
    print("接口验证通过")

if __name__ == "__main__":
    test_get_user()
```

下一页把它组织成真正的 pytest 测试框架。
