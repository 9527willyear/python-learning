# 面向对象：类与对象

> 前面学的函数是"把代码打包"，这一章的类（class）是"把**数据和操作数据的方法**打包"。这是自动化测试框架设计的基石 —— Page Object 模式就是面向对象的直接应用。

## 1. 为什么需要类：一个具体的痛点

假设要写一个"用户管理系统"，用函数学到的知识，可能会这样组织：

```python
# 数据和操作分离的写法
user1 = {"name": "张三", "age": 18, "level": 0}
user2 = {"name": "李四", "age": 25, "level": 3}

def upgrade(user):
    user["level"] += 1

def show(user):
    print(f"{user['name']}, 等级{user['level']}")

upgrade(user1)
show(user1)
```

能工作，但有两个问题：
1. 数据和操作是**分离的**，`upgrade` 需要用户手动传 `user1`，容易传错
2. 如果新增了"积分"字段，所有处理函数都得改

**类的解决思路**：把"用户的数据"和"用户的操作"绑在一起，成为一个整体 —— **对象**。

## 2. 类和对象：图纸与房子

- **类（Class）**：图纸，描述"用户长什么样、能干什么"
- **对象（Object / 实例）**：按图纸造出来的具体的用户

```python
class User:              # 定义类（图纸）
    def __init__(self, name, age):     # 造对象时自动执行
        self.name = name    # 对象自己的数据
        self.age = age
        self.level = 0

    def upgrade(self):    # 对象自己的操作
        self.level += 1

    def show(self):
        return f"{self.name}, 等级{self.level}"

# 按图纸造对象
user1 = User("张三", 18)
user2 = User("李四", 25)

user1.upgrade()      # user1 自己升级，和 user2 互不影响
print(user1.show())  # 张三, 等级1
print(user2.show())  # 李四, 等级0
```

注意两个对象**互相独立**：user1 升级不影响 user2，因为每个对象有自己的数据。

## 3. `self` 到底是什么：最大的认知障碍

几乎所有初学者都卡在这里：`def upgrade(self):` 里的 `self` 是什么？

**self 就是"当前这个对象自己"**。看执行过程：

```python
user1.upgrade()     # 等价于 User.upgrade(user1)
                    # self 自动被替换成 user1
```

所以 `self.level += 1` 实际上是 `user1.level += 1`。`self` 只是"当前调用方法的那个对象"的占位符。

> **规则**：类里的方法第一个参数永远是 self（Python 强制要求），调用时**不用手动传**，Python 自动填充。

## 4. `__init__`：对象的"出生登记"

`__init__`（读作 init）在**创建对象时自动执行**，负责初始化数据：

```python
user1 = User("张三", 18)
# 等价于：造一个空对象 → 调用 User.__init__(空对象, "张三", 18)
# 所以 self.name = name 就是给对象"填表"
```

为什么叫"双下划线"开头？这是 Python 的**魔术方法**（特殊方法），系统会在特定时机自动调用。后面还会遇到 `__str__`、`__len__` 等。

## 5. 实例属性 vs 类属性

```python
class User:
    species = "人类"        # 类属性：所有对象共享

    def __init__(self, name):
        self.name = name    # 实例属性：每个对象独立

user1 = User("张三")
user2 = User("李四")

print(user1.species)    # 人类（类属性共享）
print(user2.species)    # 人类
print(user1.name)       # 张三（实例属性独立）
print(user2.name)       # 李四
```

**记忆点**：实例属性（`self.xxx`）跟着对象走，类属性（`类名.xxx`）跟着类走，所有对象共享。

## 6. 继承：站在别人的代码上继续写

假设要写"VIP 用户"，VIP 也是用户，只是多了特权字段。不需要重新写，**继承**普通用户类：

```python
class User:
    def __init__(self, name, age):
        self.name = name
        self.age = age
        self.level = 0

    def show(self):
        return f"{self.name}, 等级{self.level}"

class VipUser(User):      # 继承 User
    def __init__(self, name, age, vip_days):
        super().__init__(name, age)    # 调用父类的 __init__
        self.vip_days = vip_days       # VIP 特有字段

    def show(self):                    # 重写（覆盖）父类方法
        base = super().show()          # 调用父类的 show
        return f"{base} (VIP {self.vip_days}天)"

vip = VipUser("王五", 30, 365)
print(vip.show())    # 王五, 等级0 (VIP 365天)
```

- `class VipUser(User)` 表示 VipUser **继承** User
- `super()` 指代父类，用于调用父类的方法
- 同名方法（`show`）在子类中重写，会**覆盖**父类的

> **什么时候用继承**：当 B 类是 A 类的一种（VIP 用户是用户的一种），用继承。Page Object 里的 BasePage 和 LoginPage 也是这个关系。

## 7. 魔术方法：让对象"智能"起来

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __str__(self):            # print(对象) 时自动调用
        return f"({self.x}, {self.y})"

    def __add__(self, other):     # 对象 + 对象 时自动调用
        return Point(self.x + other.x, self.y + other.y)

p1 = Point(1, 2)
p2 = Point(3, 4)
print(p1)          # (1, 2)   自动调用 __str__
p3 = p1 + p2       # 自动调用 __add__
print(p3)          # (4, 6)
```

常用魔术方法：`__str__`（打印）、`__len__`（len()）、`__eq__`（==）、`__add__`（+）、`__init__`（构造）。

## 8. 实战：银行账户系统

```python
class BankAccount:
    """银行账户类"""
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        """存款"""
        if amount <= 0:
            raise ValueError("存款金额必须大于0")
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        """取款，余额不足抛异常"""
        if amount > self.balance:
            raise ValueError("余额不足")
        self.balance -= amount
        return self.balance

    def __str__(self):
        return f"账户:{self.owner}, 余额:{self.balance}"

# 使用
acc = BankAccount("张三", 100)
acc.deposit(50)
print(acc)                  # 账户:张三, 余额:150

try:
    acc.withdraw(200)
except ValueError as e:
    print(f"取款失败: {e}")   # 取款失败: 余额不足
```

这个例子整合了本章所有知识点：类、`__init__`、self、方法、魔术方法、raise 抛异常。

## 9. 面向对象在自动化中的应用：Page Object

回过头看 Web 自动化那一章的 Page Object：

```python
class LoginPage(BasePage):      # 继承：登录页是一种页面
    USER_INPUT = (By.ID, "username")    # 类属性：所有实例共享的定位

    def login(self, username, password):    # 实例方法：操作这个页面
        self.input(self.USER_INPUT, username)
        self.click(self.LOGIN_BTN)
```

**为什么框架都长这样？** 因为面向对象让代码"按职责分类" —— BasePage 管通用操作，LoginPage 只管登录逻辑，测试代码只管调用 `login()`。改界面只改类，用例不用动。

## 10. 练习题

**练习 1**：写一个 `Book` 类，有 `title` 和 `price` 属性，加一个 `discount()` 方法打 8 折。

<details><summary>参考答案</summary>

```python
class Book:
    def __init__(self, title, price):
        self.title = title
        self.price = price

    def discount(self):
        return self.price * 0.8

b = Book("Python 入门", 59)
print(b.discount())    # 47.2
```

</details>

**练习 2**：写一个 `Student` 类继承 `User` 类（上面第 5 节的 User），学生有 `grade` 属性，重写 `show()` 在末尾显示年级。

<details><summary>参考答案</summary>

```python
class Student(User):
    def __init__(self, name, age, grade):
        super().__init__(name, age)
        self.grade = grade

    def show(self):
        return f"{super().show()} (年级{self.grade})"

stu = Student("小明", 15, 9)
print(stu.show())    # 小明, 等级0 (年级9)
```

</details>

**练习 3**：给 `BankAccount` 加一个 `transfer(other, amount)` 方法，实现转账（从当前账户扣钱，加到另一个账户），并处理余额不足的情况。

<details><summary>参考答案</summary>

```python
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("余额不足")
        self.balance -= amount
        return self.balance

    def transfer(self, other, amount):
        self.withdraw(amount)      # 复用已有方法
        other.deposit(amount)
        return self.balance

acc1 = BankAccount("张三", 100)
acc2 = BankAccount("李四", 50)
acc1.transfer(acc2, 30)
print(acc1.balance)    # 70
print(acc2.balance)    # 80
```

</details>

## 小结

- **类是图纸，对象是房子**；一个类可以造无数个对象
- `self` 就是"当前对象自己"，调用时 Python 自动填充，不用手动传
- `__init__` 在创建对象时自动执行，负责初始化数据
- 实例属性独立（`self.xxx`），类属性共享（`类名.xxx`）
- 继承用 `class 子类(父类)`，`super()` 调用父类方法
- 魔术方法（`__str__`/`__add__` 等）让对象"智能"，Python 自动调用
- Page Object 就是面向对象思想的直接应用
