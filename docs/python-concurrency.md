# 并发基础：线程、进程与 asyncio

> 面试高频："Python 的多线程为什么鸡肋？""什么是 GIL？"这一章建立正确的并发认知，知道什么场景用什么方案。

## 1. 并发是什么：一个厨师做饭的比喻

假设你是厨师，要做 3 道菜：

**串行（不做并发）**：做完一道再做下一道。总时间 = 三道菜时间之和。

**并发（同时做）**：炉灶上炖着汤（等待），同时去切菜（干活），汤好了去调味。总时间大幅缩短。

程序里的并发就是：**当某个任务在"等"（网络请求、文件读取）时，让 CPU 去做别的事，别干等着**。

## 2. Python 的三种并发方式

| 方式 | 适用场景 | 一句话理解 |
| --- | --- | --- |
| **多线程 threading** | IO 密集型（等网络、等文件） | 同一个厨房里多个厨师轮流干活 |
| **多进程 multiprocessing** | CPU 密集型（计算、数据处理） | 多个厨房，真正的并行 |
| **asyncio** | 高并发 IO（大量网络请求） | 一个厨师超强，能同时盯几百个锅 |

**怎么判断 IO 密集还是 CPU 密集？**

- **IO 密集**：大部分时间花在"等"—— 等接口返回、等文件读写、等数据库查询。自动化测试就是典型的 IO 密集。
- **CPU 密集**：大部分时间花在"算"—— 数据处理、图像识别、加密计算。

## 3. GIL：为什么 Python 多线程"鸡肋"

**GIL（全局解释器锁）**是 Python 解释器（CPython）的一把大锁：**同一时刻只允许一个线程执行 Python 代码**。

后果：

```python
# 用多线程做计算
import threading

def count():
    for i in range(1000000):
        pass

# 两个线程同时跑 count，结果比单线程还慢！
```

因为 GIL 的存在，两个线程在 CPU 上**轮流执行**，不但没加速，还多了切换开销。

> **GIL 是面试必考点**。记住一句话：GIL 让 Python 多线程无法利用多核 CPU 做计算，但做 IO 操作（等待时）不受影响，因为等待时线程会释放 GIL。

### GIL 的正确理解

- **多线程 + IO 密集**：✅ 有效（等待时释放 GIL，其他线程可以干活）
- **多线程 + CPU 密集**：❌ 无效（GIL 限制，无法并行）
- **多进程 + CPU 密集**：✅ 有效（每个进程独立 GIL，真并行）

## 4. 多线程：适合 IO 密集

```python
import threading
import time

def task(name, seconds):
    print(f"{name} 开始")
    time.sleep(seconds)       # 模拟 IO 等待（网络请求、文件读写）
    print(f"{name} 完成")

start = time.time()

t1 = threading.Thread(target=task, args=("任务1", 2))
t2 = threading.Thread(target=task, args=("任务2", 2))

t1.start()
t2.start()
t1.join()      # join：等待线程结束
t2.join()

print(f"总耗时 {time.time() - start:.2f} 秒")
# 输出：总耗时约 2 秒（两个任务同时等待，不是 4 秒）
```

> **自动化中的应用**：同时执行多个接口请求、并行测试多个浏览器。

## 5. 多进程：适合 CPU 密集

```python
import multiprocessing
import time

def calc(n):
    return sum(i * i for i in range(n))

if __name__ == "__main__":     # Windows 必须加这行！
    start = time.time()
    
    with multiprocessing.Pool(4) as pool:    # 4 个进程
        results = pool.map(calc, [1000000, 1000000, 1000000, 1000000])
    
    print(f"总耗时 {time.time() - start:.2f} 秒")
```

> **Windows 坑**：`multiprocessing` 在 Windows 上必须写在 `if __name__ == "__main__":` 里，否则会无限递归创建进程。

## 6. asyncio：一个线程的超强并发

asyncio 是"单线程做大量 IO 并发"的方案，适合同时发几百上千个请求：

```python
import asyncio
import aiohttp      # pip install aiohttp

async def fetch(url):
    async with aiohttp.ClientSession() as session:
        async with session.get(url) as resp:
            return await resp.text()

async def main():
    urls = ["https://api1.com", "https://api2.com", "https://api3.com"]
    tasks = [fetch(url) for url in urls]
    results = await asyncio.gather(*tasks)     # 同时发起所有请求
    return results

asyncio.run(main())
```

**特点**：一个线程，通过"协程"（async/await）同时管理几百个等待中的请求，内存占用远低于几百个线程。

> **类比**：多线程是"多雇几个厨师"，asyncio 是"一个超强厨师能同时盯几百个锅"。

## 7. 三种方式怎么选

```
要并发吗？
├── IO 密集（等网络/文件）
│   ├── 并发量小（几十个） → 多线程（简单）
│   └── 并发量大（几百几千） → asyncio（省内存）
└── CPU 密集（计算）
    └── 多进程（绕开 GIL）
```

## 8. 面试高频问答

**Q：什么是 GIL？**

全局解释器锁，CPython 解释器的特性，同一时刻只允许一个线程执行 Python 代码。后果：多线程无法利用多核 CPU 做计算。

**Q：为什么 GIL 存在还有多线程？**

因为 IO 密集任务（等待时）线程会释放 GIL，其他线程可以干活，所以多线程做 IO 是有效的。GIL 只影响 CPU 密集。

**Q：多线程和多进程的区别？**

多线程共享内存，开销小，但受 GIL 限制无法并行计算；多进程独立内存，开销大，但能真并行利用多核。

**Q：asyncio 是什么？**

单线程的协程并发模型，通过 async/await 让一个线程同时管理大量 IO 等待，适合高并发网络请求。

## 9. 练习题

**练习 1**：用多线程同时下载 3 个网页，对比和串行下载的耗时差异。

<details><summary>参考答案</summary>

```python
import threading
import time
import requests

def download(url):
    requests.get(url)
    print(f"{url} 完成")

urls = ["https://httpbin.org/delay/2"] * 3

# 串行
start = time.time()
for url in urls:
    download(url)
print(f"串行耗时 {time.time() - start:.2f} 秒")    # 约 6 秒

# 多线程
start = time.time()
threads = [threading.Thread(target=download, args=(url,)) for url in urls]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(f"多线程耗时 {time.time() - start:.2f} 秒")    # 约 2 秒
```

</details>

**练习 2**：用 `concurrent.futures.ThreadPoolExecutor` 实现同样的多线程下载（更简洁的写法）。

<details><summary>参考答案</summary>

```python
from concurrent.futures import ThreadPoolExecutor
import requests
import time

def download(url):
    requests.get(url)
    return url

urls = ["https://httpbin.org/delay/2"] * 3

start = time.time()
with ThreadPoolExecutor(max_workers=3) as pool:
    results = list(pool.map(download, urls))
print(f"耗时 {time.time() - start:.2f} 秒")    # 约 2 秒
```

`ThreadPoolExecutor` 是更现代的写法，不用手动管理线程。

</details>

**练习 3（面试模拟）**：解释为什么下面的代码用多线程比单线程还慢。

```python
def count():
    for i in range(1000000):
        pass

# 多线程
t1 = threading.Thread(target=count)
t2 = threading.Thread(target=count)
```

<details><summary>参考答案</summary>

因为这是 CPU 密集任务（计算），受 GIL 限制，多线程无法并行执行，反而多了线程切换的开销，所以比单线程慢。应该用多进程或单线程。

</details>

## 小结

- 并发 = 让 CPU 别干等，等的时候做别的事
- IO 密集用多线程，CPU 密集用多进程，高并发 IO 用 asyncio
- GIL 让 Python 多线程无法并行计算，但不影响 IO 密集任务
- `threading` 手动管理线程，`ThreadPoolExecutor` 更简洁
- 面试高频：GIL、多线程 vs 多进程、asyncio 原理
