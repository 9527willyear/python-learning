# 定时任务与邮件

## 发邮件（smtplib）

Python 内置 `smtplib` 就能发邮件，配合定时任务可实现"每日自动发送报表"：

```python
import smtplib
from email.mime.text import MIMEText
from email.header import Header

# QQ邮箱需要先在 设置→账户 里开启 SMTP 并获取授权码
sender = "你的邮箱@qq.com"
password = "SMTP授权码（不是登录密码）"
receiver = "收件人@example.com"

msg = MIMEText("这是邮件正文，附件内容等", "plain", "utf-8")
msg["Subject"] = Header("每日自动报表", "utf-8")
msg["From"] = sender
msg["To"] = receiver

with smtplib.SMTP_SSL("smtp.qq.com", 465) as smtp:
    smtp.login(sender, password)
    smtp.sendmail(sender, [receiver], msg.as_string())
print("邮件发送成功")
```

各邮箱 SMTP 地址：QQ 邮箱 `smtp.qq.com`、163 邮箱 `smtp.163.com`，端口都用 465（SSL）。

## 定时执行的三种方式

### 方式一：schedule 库（脚本内定时）

```bash
pip install schedule
```

```python
import schedule
import time

def job():
    print("执行定时任务...")

schedule.every().day.at("09:00").do(job)       # 每天 9 点
schedule.every(10).minutes.do(job)             # 每 10 分钟
schedule.every().monday.at("08:30").do(job)    # 每周一 8:30

while True:
    schedule.run_pending()
    time.sleep(1)
```

简单直观，但要求脚本一直运行，电脑重启就没了。

### 方式二：Windows 任务计划程序（推荐 Windows 用户）

1. `Win + R` 输入 `taskschd.msc` 打开任务计划程序
2. 右侧"创建基本任务"，设置名称、触发时间
3. 操作选择"启动程序"，程序填 `python`，参数填脚本的完整路径，例如 `D:\scripts\daily_report.py`
4. 保存后系统会按时间自动运行，不需要脚本常驻

### 方式三：Linux crontab（服务器场景）

```bash
crontab -e
# 每天 9:00 执行
0 9 * * * /usr/bin/python3 /home/user/daily_report.py >> /var/log/report.log 2>&1
```

## 实战：每天备份并邮件通知

```python
import schedule, time, shutil, datetime
import smtplib
from email.mime.text import MIMEText

def backup():
    today = datetime.date.today().strftime("%Y%m%d")
    shutil.copytree("重要数据", f"backup/重要数据_{today}")
    send_mail(f"{today} 备份完成")

def send_mail(text):
    msg = MIMEText(text, "plain", "utf-8")
    msg["Subject"] = "备份通知"
    msg["From"] = "你的邮箱@qq.com"
    msg["To"] = "收件人@example.com"
    with smtplib.SMTP_SSL("smtp.qq.com", 465) as s:
        s.login("你的邮箱@qq.com", "SMTP授权码")
        s.send_message(msg)

schedule.every().day.at("09:00").do(backup)

while True:
    schedule.run_pending()
    time.sleep(1)
```

::: warning 安全提醒
邮箱授权码属于敏感信息，不要直接写死在公开仓库的代码里，建议放到配置文件或环境变量中读取。
:::
