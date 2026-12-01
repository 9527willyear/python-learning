# Appium 原理与环境搭建

Appium 是移动端自动化的主流工具，相当于"手机版的 Selenium"。用同样的 Python 语法，让代码替你操作手机 App。

## 原理一句话

Python 脚本 → Appium Server（服务）→ 手机（真机/模拟器）。你写指令，Appium 帮你翻译成手机能懂的操作。这个模式叫 **C/S 架构**。

## 环境搭建清单

| 组件 | 作用 | 安装方式 |
| --- | --- | --- |
| JDK | Appium 依赖 Java 环境 | 官网安装，配置 `JAVA_HOME` |
| Node.js | Appium Server 用 Node 写的 | 官网安装 LTS 版 |
| Appium Server | 自动化服务核心 | `npm install -g appium` |
| UiAutomator2 Driver | 安卓驱动 | `appium driver install uiautomator2` |
| Android SDK | adb、模拟器等工具 | 装 Android Studio 或单独 SDK |
| Appium-Python-Client | Python 客户端库 | `pip install Appium-Python-Client` |
| 模拟器（可选） | 没有真机时用 | 雷电/夜神/Android Studio AVD |

```bash
npm install -g appium
appium driver install uiautomator2
pip install Appium-Python-Client

# 启动服务（默认监听 4723 端口）
appium
```

## 检查手机连接

```bash
adb devices
# 显示设备序列号即连接成功：
# emulator-5554   device
```

模拟器常用连接方式：雷电模拟器 `adb connect 127.0.0.1:5555`，夜神 `adb connect 127.0.0.1:62001`。

## Desired Capabilities：告诉 Appium 操作什么

连接信息通过一个字典传递：

```python
caps = {
    "platformName": "Android",                    # 平台
    "appium:deviceName": "emulator-5554",         # 设备名（adb devices 里的）
    "appium:appPackage": "com.android.settings",  # 要打开的 App 包名
    "appium:appActivity": ".Settings",            # App 入口页面
    "appium:automationName": "UiAutomator2",      # 驱动类型
    "appium:noReset": True                        # 不重置 App 状态（保留登录）
}
```

**怎么查包名和 Activity？** 先在手机上打开目标 App，然后执行：

```bash
adb shell dumpsys window | grep mCurrentFocus
# 输出类似：com.android.settings/.Settings
# 斜杠前是包名，后面是 Activity
```

## 第一个脚本：打开手机"设置"

```python
from appium import webdriver
from appium.options.android import UiAutomator2Options

caps = {
    "platformName": "Android",
    "appium:deviceName": "emulator-5554",
    "appium:appPackage": "com.android.settings",
    "appium:appActivity": ".Settings",
    "appium:automationName": "UiAutomator2"
}

options = UiAutomator2Options().load_capabilities(caps)
driver = webdriver.Remote("http://127.0.0.1:4723", options=options)

print("当前页面:", driver.current_activity)
driver.quit()
```

运行后手机上会自动打开设置页面 —— APP 自动化的"Hello World"完成。

## 用 Appium Inspector 看元素

Appium Inspector 是官方的可视化工具，连接设备后可以点击界面元素查看它的属性（id、text、xpath），相当于网页的 F12。下载地址见 Appium 官网，配好和脚本相同的 capabilities 点 Start Session 即可。

::: warning 常见坑
- `adb devices` 看不到设备：检查模拟器是否 adb connect 成功、手机是否开启 USB 调试
- 脚本报 "An unknown server-side error"：多半是 capabilities 里的包名/Activity 写错了
- Appium Server 记得保持运行，脚本是通过 HTTP 连到它的
:::
