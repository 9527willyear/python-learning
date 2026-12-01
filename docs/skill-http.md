# HTTP 协议与抓包

> 接口自动化的前置知识：你得先懂"浏览器和服务器怎么对话"，才能写出测试代码。这一章讲 HTTP 协议的核心概念和抓包工具的使用。

## 1. HTTP 是什么：浏览器和服务器的"对话规则"

打开网页时发生了什么？浏览器给服务器发了一条**请求**（Request），服务器回了一条**响应**（Response）。这个对话的规则就是 HTTP 协议。

```
浏览器                          服务器
  │                               │
  ├──── 请求（GET /index.html）──→│
  │                               │
  │←─── 响应（200 OK + 网页内容）──┤
  │                               │
```

## 2. 请求的组成：像寄快递

HTTP 请求 = 地址（URL）+ 方法（Method）+ 头部（Headers）+ 内容（Body），就像寄快递：收件地址、快递方式、包装要求、包裹内容。

### 请求方法（Method）：你要干什么

| 方法 | 用途 | 类比 |
| --- | --- | --- |
| GET | 获取数据（查询） | "给我看看" |
| POST | 提交数据（创建） | "我要寄东西" |
| PUT | 更新数据（全量替换） | "我要换掉" |
| DELETE | 删除数据 | "我要删掉" |

**接口测试中最常见的：GET 查、POST 改**。

### URL：请求发给谁

```
https://api.example.com/users?id=123
└───┬───┘ └─────┬──────┘└─┬─┘└──┬──┘
   协议          域名      路径   查询参数
```

### Headers：附加说明

- `Content-Type`：Body 的格式（json、form、html）
- `Authorization`：身份凭证（token）
- `Cookie`：登录状态
- `User-Agent`：客户端类型（浏览器、APP）

### Body：请求内容

POST 请求才有 Body，常见格式：
- **JSON**：`{"username": "test", "password": "123"}` （接口测试最常见）
- **表单**：`username=test&password=123` （网页表单）
- **文件**：上传图片、文档

## 3. 响应的组成：服务器怎么说

### 状态码（Status Code）：结果的"红绿灯"

| 状态码 | 含义 | 什么时候遇到 |
| --- | --- | --- |
| 200 | 成功 | 请求正常返回 |
| 301/302 | 重定向 | 网页搬家了，跳转到新地址 |
| 400 | 请求错误 | 参数不对（客户端的锅） |
| 401 | 未登录 | 没登录或 token 失效 |
| 403 | 无权限 | 登录了但没权限 |
| 404 | 不存在 | URL 写错了 |
| 500 | 服务器错误 | 服务器崩了（服务器的锅） |

**记忆**：
- 2xx 成功
- 3xx 重定向
- 4xx 客户端错误（请求方的问题）
- 5xx 服务器错误（服务器的问题）

### 响应 Body：服务器返回的内容

接口测试中最关心的是 JSON 格式的响应：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 123,
    "name": "张三"
  }
}
```

用 Python 的 `requests.json()` 直接解析成字典。

## 4. 抓包工具：看清对话的细节

**抓包**就是"偷看"浏览器和服务器的对话，看到底发了什么、回了什么。常用工具：

- **浏览器开发者工具（F12）**：最简单，推荐入门
- **Charles**：专业抓包工具，支持 HTTPS、模拟器
- **Fiddler**：Windows 常用，功能类似 Charles

### 用浏览器 F12 抓包（入门推荐）

1. 按 F12 打开开发者工具
2. 点 **Network（网络）** 标签
3. 刷新网页或执行操作（登录、搜索）
4. 点某条请求，查看 **Headers（头部）、Request（请求）、Response（响应）**

你会看到：
- **Request URL**：发给谁
- **Request Method**：GET/POST
- **Request Headers**：带了什么头
- **Request Payload**：POST 的 Body 内容
- **Response**：服务器返回了什么

> **抓包的意义**：不知道接口怎么调？抓包看浏览器怎么调，然后用 Python 模仿。不知道接口返回什么？抓包看 Response，然后用 `resp.json()` 断言。

## 5. 实战：用 Python 模仿抓到的请求

假设抓包看到登录接口是这样：

```
POST https://api.example.com/login
Content-Type: application/json

{"username": "test", "password": "123456"}
```

响应：

```json
{"code": 200, "token": "abc123"}
```

用 Python 模仿：

```python
import requests

resp = requests.post(
    "https://api.example.com/login",
    json={"username": "test", "password": "123456"}
)

data = resp.json()
print(data["token"])    # abc123
```

**抓包 → 模仿 → 断言**，这就是接口测试的完整流程。

## 6. HTTPS：加密的 HTTP

现在网站都是 HTTPS（HTTP + SSL 加密），抓包工具要解密才能看到内容。

**Charles 抓 HTTPS 的步骤**：
1. 安装 Charles 根证书（菜单 Help → SSL Proxying → Install）
2. 手机/浏览器信任证书
3. 在 Charles 里勾选 SSL Proxying

详细步骤见 Charles 官网文档。

## 7. 面试高频问答

**Q：GET 和 POST 的区别？**

GET 用于查询，参数在 URL 里（可见，不安全），无 Body；POST 用于提交，参数在 Body 里（相对安全），可以传大文件。

**Q：HTTP 状态码 200/404/500 分别什么含义？**

200 成功，404 资源不存在（URL 错误），500 服务器内部错误。

**Q：HTTP 和 HTTPS 的区别？**

HTTP 明文传输，HTTPS 加密传输（SSL/TLS）。HTTPS 更安全，但需要证书。

**Q：怎么抓 HTTPS 的包？**

安装抓包工具的根证书（Charles/Fiddler），让浏览器/手机信任它。

## 8. 练习题

**练习 1**：用浏览器 F12 抓包，找到某个网站的登录请求，记录 URL、方法、Body 内容。

**练习 2**：用 Python requests 模仿抓到的登录请求，并断言返回的 token 不为空。

<details><summary>参考答案</summary>

```python
import requests

resp = requests.post(
    "https://api.example.com/login",
    json={"username": "test", "password": "123456"}
)

assert resp.status_code == 200
data = resp.json()
assert data.get("token"), "token 为空"
print(f"token: {data['token']}")
```

</details>

**练习 3**：写一个函数 `check_response(resp)`，根据不同的状态码打印不同的处理建议。

<details><summary>参考答案</summary>

```python
def check_response(resp):
    if resp.status_code == 200:
        return "成功"
    elif resp.status_code == 400:
        return "请求参数错误"
    elif resp.status_code == 401:
        return "未登录或 token 失效"
    elif resp.status_code == 404:
        return "接口地址不存在"
    elif resp.status_code >= 500:
        return "服务器错误"
    else:
        return f"未知状态码 {resp.status_code}"

import requests
resp = requests.get("https://httpbin.org/status/404")
print(check_response(resp))    # 接口地址不存在
```

</details>

## 小结

- HTTP = 浏览器和服务器的对话规则：请求（URL+方法+头部+Body）和响应（状态码+内容）
- GET 查询、POST 提交；2xx 成功、4xx 客户端错误、5xx 服务器错误
- 抓包工具（F12/Charles）看对话细节，然后用 Python 模仿
- 接口测试流程：抓包 → 用 requests 模仿 → 断言响应
- 面试高频：GET/POST 区别、状态码、HTTP/HTTPS
