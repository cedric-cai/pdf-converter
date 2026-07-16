# PDF转换工具 - 技术架构文档

## 1. 架构设计

```mermaid
flowchart LR
    subgraph 前端层
        UI[React组件]
        State[状态管理]
        Router[路由]
    end
    
    subgraph 处理层
        PDFEngine[PDF.js]
        PDFLib[pdf-lib]
        FileSaver[文件下载]
    end
    
    subgraph 样式层
        Tailwind[Tailwind CSS]
        Animations[动画系统]
    end
    
    UI --> State
    State --> Router
    Router --> UI
    UI --> PDFEngine
    UI --> PDFLib
    PDFLib --> FileSaver
```

**说明**：采用纯前端架构，无需后端服务器。所有PDF处理通过浏览器端JavaScript库完成。

---

## 2. 技术栈

| 类别 | 技术 | 版本 |
|-----|------|------|
| 框架 | React | 18.x |
| 构建工具 | Vite | 5.x |
| 样式 | Tailwind CSS | 3.x |
| 路由 | React Router DOM | 6.x |
| PDF读取 | PDF.js | 4.x |
| PDF操作 | pdf-lib | 1.x |
| 文件下载 | file-saver | 2.x |
| 图标 | Lucide React | 最新版 |
| 动画 | Framer Motion | 11.x |

---

## 3. 路由定义

| 路由 | 页面 | 描述 |
|-----|------|------|
| `/` | HomePage | 首页，工具入口 |
| `/convert` | ConvertPage | 转换工具选择页 |
| `/process` | ProcessPage | 处理工具选择页 |
| `/workspace/:toolId` | WorkspacePage | 文件处理工作台 |

---

## 4. 组件结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.jsx       # 顶部导航
│   │   └── Container.jsx    # 页面容器
│   ├── home/
│   │   ├── HeroSection.jsx  # 首页主入口区
│   │   ├── ToolGrid.jsx      # 工具网格
│   │   └── CategoryCard.jsx # 分类卡片
│   ├── workspace/
│   │   ├── DropZone.jsx     # 拖拽上传区
│   │   ├── FileList.jsx     # 文件列表
│   │   ├── OptionPanel.jsx # 选项面板
│   │   ├── ProgressBar.jsx  # 进度条
│   │   └── ResultPanel.jsx  # 结果展示
│   └── ui/
│       ├── Button.jsx
│       ├── Card.jsx
│       └── IconButton.jsx
├── pages/
│   ├── HomePage.jsx
│   ├── ConvertPage.jsx
│   ├── ProcessPage.jsx
│   └── WorkspacePage.jsx
├── hooks/
│   ├── useFileHandler.js    # 文件处理Hook
│   └── usePdfProcessor.js   # PDF操作Hook
├── utils/
│   ├── pdfConverter.js      # PDF转换工具
│   └── pdfProcessor.js      # PDF处理工具
├── constants/
│   └── tools.js             # 工具配置
├── App.jsx
├── main.jsx
└── index.css
```

---

## 5. 核心工具配置

### 5.1 转换工具

| 工具ID | 名称 | 输入格式 | 输出格式 |
|-------|------|---------|---------|
| pdf-to-word | PDF转Word | .pdf | .docx |
| pdf-to-excel | PDF转Excel | .pdf | .xlsx |
| pdf-to-ppt | PDF转PPT | .pdf | .pptx |
| pdf-to-jpg | PDF转图片 | .pdf | .jpg |
| word-to-pdf | Word转PDF | .docx | .pdf |
| excel-to-pdf | Excel转PDF | .xlsx | .pdf |

### 5.2 处理工具

| 工具ID | 名称 | 功能描述 |
|-------|------|---------|
| merge | 合并PDF | 将多个PDF合并为一个 |
| split | 拆分PDF | 按页面范围拆分 |
| compress | 压缩PDF | 减小文件大小 |
| encrypt | 加密PDF | 添加密码保护 |
| rotate | 旋转PDF | 旋转页面角度 |

---

## 6. 状态管理

使用 React Context + useReducer 进行全局状态管理：

```typescript
interface AppState {
  currentTool: string | null;
  files: UploadedFile[];
  processingStatus: 'idle' | 'processing' | 'done' | 'error';
  progress: number;
  result: ResultFile | null;
}
```

---

## 7. 第三方库说明

| 库名 | 用途 | 关键API |
|-----|------|---------|
| pdf-lib | PDF创建和编辑 | PDFDocument.load(), save() |
| pdfjs-dist | PDF渲染和解析 | getDocument(), render() |
| file-saver | 文件下载 | saveAs(blob, filename) |
| framer-motion | 动画效果 | motion.div, AnimatePresence |
