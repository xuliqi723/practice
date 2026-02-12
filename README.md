# 棒球规则教学游戏 ⚾

## 🚀 启动方式

### 方式 1：使用桌面应用（推荐）
双击桌面上的 **"棒球规则游戏.app"** 图标即可启动游戏

### 方式 2：使用命令脚本
双击桌面上的 **"棒球规则游戏.command"** 文件

### 方式 3：直接打开文件
直接双击以下文件：
```
/Users/xuliqi/Desktop/Claude Code/practice/index.html
```

## 📱 推荐浏览器
- Safari（最佳）
- Chrome
- Firefox
- Edge

## 🎮 游戏特点
- ✅ 15 个精心设计的场景
- ✅ 生动的动画演示
- ✅ 详细的规则解释
- ✅ 每次游戏题目随机
- ✅ 实时反馈和学习

## 🔄 更新游戏
如果需要更新题库或修改内容，编辑以下文件：
- 题目数据：`/Users/xuliqi/Desktop/Claude Code/practice/data/scenarios.json`
- 场地配置：`/Users/xuliqi/Desktop/Claude Code/practice/data/field-config.json`

## ❓ 常见问题

### 1. 启动器打不开？
右键点击启动器 → 选择"打开"→ 在弹出的对话框中点击"打开"

### 2. 游戏加载失败？
- 检查 HTML 文件路径是否正确
- 确保所有 CSS 和 JS 文件都在正确位置
- 刷新浏览器（Cmd + R）

### 3. 如何添加到 Dock？
将 "棒球规则游戏.app" 拖到 Dock 栏即可

## 📂 项目结构
```
Claude Code/practice/
├── index.html              # 主文件
├── css/                    # 样式文件
│   ├── main.css
│   ├── field.css
│   └── responsive.css
├── js/                     # JavaScript 文件
│   ├── app.js
│   ├── state-manager.js
│   ├── field-renderer.js
│   ├── scenario-manager.js
│   └── ui-controller.js
└── data/                   # 数据文件
    ├── scenarios.json
    └── field-config.json
```

## 🎯 快捷键
- **重播动画**：点击场地右上角的"🔄 重播动画"按钮
- **刷新页面**：Cmd + R

## 💡 提示
- 每次答题后仔细阅读规则解释
- 点击"重播动画"可以反复观看场景
- 完成游戏后点击"再玩一次"题目会重新随机排序

---
祝你学习愉快！⚾
