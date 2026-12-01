# 函数与模块

> 函数是编程世界最重要的发明之一。这一章讲透三件事：**为什么要发明函数、参数怎么玩、代码多了怎么组织（模块）**。

## 1. 为什么需要函数：告别复制粘贴

先感受没有函数的痛苦。假设要计算三个订单的折扣价：

```python
# 不用函数的写法
price1 = 100 * 0.8
price2 = 250 * 0.8
price3 = 89.9 * 0.8
print(f"订单1: {price1}, 订单2: {price2}, 订单3: {price3}")
```

看着还行？但如果折扣规则改成"满 200 打 8 折，不满 200 打 9 折"，你要改三处，改漏一处就是 bug。这就是**重复代码的原罪：改一处，漏一片**。

用函数解决：

```python
def discount_price(price):
    """根据价格计算折扣价：满200打8折，否则打9折"""
    if price >= 200:
        return price * 0.8
    return price * 0.9

print(f"订单1: {discount_price(100)}")
print(f"订单2: {discount_price(250)}")
print(f"订单3: {discount_price(89.9)}")
```

现在规则只写在一处，改一处全部生效。**函数 = 把一段逻辑打包命名，哪里需要调哪里。**

### 函数的解剖

```python
def add(a, b):        # def 定义；add 是名字；(a, b) 是参数
    """两数相加"""     # 文档字符串：说明函数干什么（好习惯）
    return a + b      # return 把结果交还给调用者

result = add(3, 5)    # 调用：传入实参 3 和 5，接收返回值
```

## 2. return 的三个认知误区

**误区 1：print 和 return 分不清。**

```python
def add(a, b):
    print(a + b)      # 只是"显示"在屏幕上，不是"返回"

result = add(3, 5)
print(result)         # None —— 因为没有 return！
```

`print` 是给人看的输出，`return` 是给代码的交接。想让函数的结果被后续代码使用，必须用 `return`。

**误区 2：不写 return，函数也有返回值。**

所有函数都有返回值，不写 return 时默认返回 `None`。判断函数有没有真正返回值，就看它有没有 return。

**误区 3：return 之后还能执行代码。**

```python
def f():
    return 1
    print("这句永远不会执行")   # return 之后函数就结束了
```

## 3. 参数的进阶玩法

### 默认参数：给常用值"兜底"

```python
def greet(name, greeting="你好"):
    return f"{greeting}, {name}"

print(greet("张三"))            # 你好, 张三（用默认值）
print(greet("李四", "Hello"))   # Hello, 李四（覆盖默认值）
```

### ⚠️ 经典大坑：可变的默认参数

```python
def add_item(item, box=[]):
    box.append(item)
    return box

print(add_item("苹果"))     # ['苹果']
print(add_item("香蕉"))     # ['苹果', '香蕉'] —— 为什么苹果还在？！
```

**原因**：默认参数 `[]` 在函数定义时只创建一次，之后每次调用**共享同一个列表**。修复方法是默认 None，函数内部再创建：

```python
def add_item(item, box=None):
    if box is None:
        box = []            # 每次调用都新建，互不影响
    box.append(item)
    return box
```

> 这是 Python 面试高频题，也是真实项目里常见 bug。记住一句话：**默认参数别用可变对象（列表、字典），用 None 兜底**。

### *args 和 **kwargs：参数数量不固定

```python
def total(*nums):            # *nums 收集任意多个位置参数，形成元组
    print(type(nums))        # <class 'tuple'>
    return sum(nums)

print(total(1, 2))           # 3
print(total(1, 2, 3, 4))     # 10

def profile(**info):         # **info 收集任意多个关键字参数，形成字典
    print(type(info))        # <class 'dict'>
    return info

print(profile(name="张三", age=18, city="北京"))
```

`requests` 库的 `requests.get(url, **kwargs)` 就是利用这个机制，让你随便传 `headers`、`timeout` 等任意关键字参数。

## 4. 变量作用域：谁能看到谁

```python
count = 0            # 全局变量：定义在函数外

def add():
    count = 1        # 局部变量：函数内部新建，外面的 count 不受影响

add()
print(count)         # 0 —— 外面的 count 没变！
```

函数内部赋值，默认创建**局部变量**，不会动外面的同名变量。想在函数里改全局变量，需要用 `global` 声明（但尽量避免，全局变量是维护噩梦）：

```python
def add():
    global count
    count += 1
```

> **规则**：函数内可以**读**全局变量，但**写**需要用 `global`。测试框架里的 `driver` 能各处使用，靠的就是把它放进 fixture 返回的作用域里。

## 5. lambda：一次性的小函数

`lambda` 是"写一行就扔"的函数，最常出现在排序和 map/filter 里：

```python
square = lambda x: x ** 2     # 等价于 def square(x): return x ** 2
print(square(5))              # 25

# 实战场景：按字典里的某个字段排序
users = [{"name": "张三", "age": 30}, {"name": "李四", "age": 18}]
users.sort(key=lambda u: u["age"])
print(users)                  # 李四(18) 排在前面
```

> **何时用 lambda**：逻辑只有一行、且只用一次。逻辑复杂就老老实实写 def。

## 6. 模块：代码的文件夹

一个 `.py` 文件就是一个**模块**，和文件夹分类的道理一样：

```
my_project/
├── main.py        # 主程序入口
├── utils.py       # 工具函数
└── config.py      # 配置
```

```python
# utils.py
def double(x):
    return x * 2

# main.py
import utils              # 导入整个模块
print(utils.double(5))    # 10

from utils import double  # 只导入 double 函数
print(double(5))          # 10
```

### `if __name__ == "__main__"` 到底是什么意思

```python
# utils.py
def double(x):
    return x * 2

print("模块被加载了")

if __name__ == "__main__":
    print(double(5))       # 只有直接运行本文件才执行
```

每个模块都有个内置变量 `__name__`：
- **直接运行** `python utils.py` 时，`__name__` 是 `"__main__"`
- 被别的文件 **import** 时，`__name__` 是 `"utils"`

所以 `if __name__ == "__main__"` 的意思是"**只在直接运行时执行这段代码**"。这样别人 import 你的模块时，不会意外执行测试代码。

### pip 与虚拟环境：第三方库的正确姿势

```bash
pip install requests      # 安装第三方库
```

但所有项目共用一个全局 pip 环境会有问题：A 项目要 selenium 4.0，B 项目要 selenium 5.0，装在一起就冲突。解决方案是**虚拟环境（venv）**—— 给每个项目一个独立的"库房间"：

```bash
python -m venv venv           # 创建名为 venv 的虚拟环境

# Windows 激活
venv\Scripts\activate
# macOS/Linux 激活
source venv/bin/activate

pip install selenium          # 此时安装只影响本项目的 venv
deactivate                    # 退出虚拟环境
```

激活后命令行前面会出现 `(venv)`，说明你在隔离环境里。以后每开新项目都建一个 venv，养成习惯。

## 7. 练习题

**练习 1**：写函数 `calc_avg(nums)` 求平均值，要求空列表返回 0。

<details><summary>参考答案</summary>

```python
def calc_avg(nums):
    if not nums:          # 空列表是 False，直接返回
        return 0
    return sum(nums) / len(nums)

print(calc_avg([80, 90, 100]))   # 90.0
print(calc_avg([]))              # 0
```

</details>

**练习 2**：写一个函数 `count_words(text)`，返回文本中单词个数（按空格分割），要求用 lambda 配合 filter 过滤掉空字符串。

<details><summary>参考答案</summary>

```python
def count_words(text):
    words = list(filter(lambda w: w != "", text.split(" ")))
    return len(words)

print(count_words("hello world  python"))   # 3
```

</details>

**练习 3**：写一个 `get_user(user_id)` 函数模拟查询用户，找不到时返回 None（不要用 print），然后写测试代码验证它。

<details><summary>参考答案</summary>

```python
def get_user(user_id):
    users = {1: "张三", 2: "李四"}
    return users.get(user_id)    # get 找不到返回 None

assert get_user(1) == "张三"
assert get_user(99) is None
print("测试通过")
```

</details>

## 小结

- 函数解决"重复代码"问题：**改一处，全生效**
- `print` 是给人看的，`return` 是给代码的，别混
- 默认参数别用列表/字典，用 `None` 兜底
- 函数内可以读全局变量，写需要 `global`（少用）
- lambda 只写一行逻辑；模块按功能分文件
- 新项目先建虚拟环境，再 pip install
