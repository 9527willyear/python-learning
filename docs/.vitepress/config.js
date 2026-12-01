import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Python自动化学习手册',
  description: 'Python 基础 + 自动化测试：Web自动化、接口自动化、APP自动化',

  base: '/python-learning/', // 根据你的仓库名称进行调整

  themeConfig: {
    search: {
      provider: 'local'
    },

    nav: [
      { text: '首页', link: '/' },
      { text: 'Python基础', link: '/python-basics.html' },
      { text: 'Python进阶', link: '/python-decorator.html' },
      { text: 'Python自动化', link: '/auto-intro.html' },
      { text: 'Web自动化', link: '/web-selenium-setup.html' },
      { text: '接口自动化', link: '/api-requests.html' },
      { text: 'APP自动化', link: '/app-appium-setup.html' },
      { text: '面试宝典', link: '/interview.html' }
    ],

    sidebar: [
      {
        text: 'Python 基础',
        items: [
          { text: '变量与数据类型', link: '/python-basics.html' },
          { text: '流程控制', link: '/python-control.html' },
          { text: '函数与模块', link: '/python-function.html' },
          { text: '文件与异常处理', link: '/python-file-exception.html' },
          { text: '面向对象：类与对象', link: '/python-oop.html' }
        ]
      },
      {
        text: 'Python 进阶',
        items: [
          { text: '装饰器与闭包', link: '/python-decorator.html' },
          { text: '迭代器与生成器', link: '/python-iterator.html' },
          { text: '深浅拷贝与可变对象', link: '/python-copy.html' },
          { text: '正则表达式', link: '/python-regex.html' },
          { text: '日志模块 logging', link: '/python-logging.html' },
          { text: '并发基础：线程与进程', link: '/python-concurrency.html' }
        ]
      },
      {
        text: 'Python 自动化',
        items: [
          { text: '自动化能做什么', link: '/auto-intro.html' },
          { text: '文件与目录批处理', link: '/auto-file.html' },
          { text: 'Excel 自动化', link: '/auto-excel.html' },
          { text: '定时任务与邮件', link: '/auto-schedule.html' }
        ]
      },
      {
        text: 'Web 自动化（Selenium）',
        items: [
          { text: '环境搭建与第一个脚本', link: '/web-selenium-setup.html' },
          { text: '元素定位详解', link: '/web-locators.html' },
          { text: '等待与常见操作', link: '/web-actions-waits.html' },
          { text: 'Page Object 与 pytest 框架', link: '/web-pytest-framework.html' },
          { text: 'Playwright：新一代工具', link: '/web-playwright.html' },
          { text: '常见报错与验证码处理', link: '/web-troubleshooting.html' }
        ]
      },
      {
        text: '接口自动化（requests + pytest）',
        items: [
          { text: 'requests 快速上手', link: '/api-requests.html' },
          { text: 'pytest 接口测试框架', link: '/api-pytest.html' },
          { text: 'pytest 深入进阶', link: '/pytest-advanced.html' },
          { text: '接口数据驱动实战（YAML）', link: '/api-data-driven.html' }
        ]
      },
      {
        text: 'APP 自动化（Appium）',
        items: [
          { text: 'Appium 原理与环境搭建', link: '/app-appium-setup.html' },
          { text: '元素定位与手机操作', link: '/app-elements-actions.html' }
        ]
      },
      {
        text: '测试必备技能',
        items: [
          { text: 'HTTP 协议与抓包', link: '/skill-http.html' },
          { text: 'MySQL 数据库基础', link: '/skill-mysql.html' },
          { text: 'Jenkins 持续集成', link: '/skill-jenkins.html' }
        ]
      },
      {
        text: '面试宝典',
        items: [
          { text: '高频面试题汇总', link: '/interview.html' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/9527willyear/python-learning' }
    ]
  }
})
