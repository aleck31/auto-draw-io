# Auto Draw.io

**AI驱动的图表创建工具 - 对话、绘制、可视化**

一个集成了 GenAI 能力的 Next.js Web应用，与draw.io图表无缝结合。通过自然语言命令和AI辅助可视化来创建、修改和增强图表。

## 目录
- [Auto Draw.io](#auto-drawio)
  - [示例](#示例)
  - [功能特性](#功能特性)
  - [快速开始](#快速开始)
    - [🐳 Docker 部署](#-docker-部署)
    - [💻 本地开发](#-本地开发)
  - [部署](#部署)
  - [多提供商支持](#多提供商支持)
  - [技术栈](#技术栈)
  - [项目结构](#项目结构)

## 示例

以下是一些示例提示词及其生成的图表：

<div align="center">
<table width="100%">
  <tr>
    <td colspan="2" valign="top" align="center">
      <strong>动画Transformer连接器</strong><br />
      <p><strong>提示词：</strong> 给我一个带有**动画连接器**的Transformer架构图。</p>
      <img src="./public/animated_connectors.svg" alt="带动画连接器的Transformer架构" width="480" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>GCP架构图</strong><br />
      <p><strong>提示词：</strong> 使用**GCP图标**生成一个GCP架构图。在这个图中，用户连接到托管在实例上的前端。</p>
      <img src="./public/gcp_demo.svg" alt="GCP架构图" width="480" />
    </td>
    <td width="50%" valign="top">
      <strong>AWS架构图</strong><br />
      <p><strong>提示词：</strong> 使用**AWS图标**生成一个AWS架构图。在这个图中，用户连接到托管在实例上的前端。</p>
      <img src="./public/aws_demo.svg" alt="AWS架构图" width="480" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Azure架构图</strong><br />
      <p><strong>提示词：</strong> 使用**Azure图标**生成一个Azure架构图。在这个图中，用户连接到托管在实例上的前端。</p>
      <img src="./public/azure_demo.svg" alt="Azure架构图" width="480" />
    </td>
    <td width="50%" valign="top">
      <strong>卡通形象</strong><br />
      <p><strong>提示词：</strong> 给我画一只可爱的熊猫。</p>
      <img src="./public/panda_demo.svg" alt="熊猫绘图" width="160" />
    </td>
  </tr>
</table>
</div>

## 功能特性

-   **LLM驱动的图表创建**：利用大语言模型通过自然语言命令直接创建和操作draw.io图表
-   **基于图像的图表复制**：上传现有图表或图像，让AI自动复制和增强
-   **PDF和文本文件上传**：上传PDF文档和文本文件，提取内容并从现有文档生成图表
-   **Web搜索与内容提取**：AI可以从URL提取完整内容，或搜索网络获取最新信息（需配置Tavily API）
-   **AI推理过程显示**：查看支持模型的AI思考过程（OpenAI o1/o3、Gemini、Claude等），按发生顺序穿插在回答中
-   **原地修改与高亮**：AI 的修改直接应用到画布，改动过的图形高亮几秒后淡出，Ctrl+Z 一步撤销整次修改
-   **选中图形再提问**：画布上选中的图形会随下一条消息发给 AI，AI 按这些图形的 id 修改；输入框里的标签可以取消
-   **用量显示**：每条回答下显示输入、输出 token 数和耗时，悬停可看缓存命中和思考 token
-   **版本卡片**：AI 每次修改画布都会生成一个版本，在对应的工具调用下显示缩略图和改动摘要（如"Changed 1 shape"），旧版本可一键恢复（Ctrl+Z 可撤回恢复）；点缩略图或输入栏的历史按钮，可把任一版本和当前画布并排对比，列出改动的图形
-   **交互式聊天界面**：与AI实时对话来完善您的图表
-   **Agent 接入（MCP / HTTP API）**：AI agent 可通过内置 MCP endpoint 自己写 XML 画图（服务端校验、保存版本、导出 PNG 和 SVG），或让服务端模型按描述生成，也可调用 `POST /api/agent/diagram`；只需填 URL 和 access code（详见 [Agent 接入文档](./docs/agent-access.md)）
-   **云架构图支持**：专门支持生成云架构图（AWS、GCP、Azure）
-   **动画连接器**：在图表元素之间创建动态动画连接器，实现更好的可视化效果
-   **图标库智能发现**：AI可以查询30个图标库（AWS、Azure、GCP、Kubernetes等）获取准确的图标名称和样式语法；常用库的清单由 `npm run shapes` 从内置的 draw.io 生成

## 快速开始

### 🐳 Docker 部署

最简单的运行方式，适合生产环境和快速体验。

**前提条件：** 安装 [Docker](https://docs.docker.com/get-docker/)

```bash
# 克隆仓库
git clone https://github.com/aleck31/auto-draw-io
cd auto-draw-io

# 构建并运行
docker build -t auto-draw-io .
docker run -d -p 3000:3000 \
  -e AI_PROVIDER=openai \
  -e AI_MODELS=gpt-4o \
  -e OPENAI_API_KEY=your_api_key \
  auto-draw-io
```

或使用配置文件：
```bash
cp .env.example .env
# 编辑 .env 填写您的 LLM 配置
docker run -d -p 3000:3000 --env-file .env auto-draw-io
```

访问 [http://localhost:3000](http://localhost:3000) 开始使用。

> **draw.io：** 应用自带固定版本的 draw.io，从本站加载，不依赖 `embed.diagrams.net`，内网和离线环境可直接使用。构建时需从 GitHub 下载一次 draw.io，离线构建方法见 [draw.io 部署说明](./docs/offline-deployment.md)。

### 💻 本地开发

适合开发者进行代码修改和功能开发。

**前提条件：** Node.js 18+ 和 npm

```bash
# 1. 克隆仓库
git clone https://github.com/aleck31/auto-draw-io
cd auto-draw-io

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 配置您的AI提供商

# 4. 启动开发服务器
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 开始开发。

**环境变量配置：**
- `AI_PROVIDER`：选择AI提供商（bedrock, openai, anthropic, google, openrouter）
- `AI_MODELS`：指定可用模型列表（逗号分隔，第一个为默认模型）
- 添加对应的API密钥（详见[AI提供商配置](./docs/ai-providers.md)）
- `ACCESS_CODE`：访问密码（可选，推荐设置）

> **安全提醒：** 不设置 `ACCESS_CODE` 可能导致模型API密钥被滥用。

> **隐私说明：** 用户自配的 API Key 通过 request body 传输（非 URL/header），服务端仅在内存中临时使用，不会持久化存储或记录到日志。

## 部署

### Vercel 部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Faleck31%2Fauto-draw-io)

1. 点击上方按钮或访问 [Vercel](https://vercel.com/new)
2. 导入此仓库
3. 在环境变量中配置您的AI提供商设置
4. 部署完成

### 其他平台

本项目是标准的 Next.js 应用，支持部署到任何支持 Node.js 的平台：

- **AWS/GCP/Azure**：使用容器服务部署 Docker 镜像
- **Railway**：连接 GitHub 仓库即可部署
- **Netlify**：支持 Next.js 静态导出
- **VPS**：使用 Docker 或 PM2 部署

详见 [Next.js 部署文档](https://nextjs.org/docs/app/building-your-application/deploying)。


## LLM Provider 支持

-   AWS Bedrock
-   OpenAI
-   Anthropic
-   Google AI
-   OpenRouter

除AWS Bedrock和OpenRouter外，其它 Provider 支持自定义端点。

📖 **[详细的提供商配置指南](./docs/ai-providers.md)** - 查看各提供商的设置说明。

**模型要求**：此任务需要强大的模型能力，因为它涉及生成具有严格格式约束的长文本（draw.io XML）。推荐使用Claude Sonnet 4.5、GPT-4o、Gemini 2.0和DeepSeek V3/R1。

注意：`claude-sonnet-4-5` 已在带有AWS标志的draw.io图表上进行训练，因此如果您想创建AWS架构图，这是最佳选择。


## 技术栈

本应用使用以下技术：

-   **Next.js**：用于前端框架和路由
-   **Vercel AI SDK**（`ai` + `@ai-sdk/*`）：用于流式AI响应和多提供商支持
-   **react-drawio**：用于图表表示和操作

图表以XML格式表示，可在draw.io中渲染。AI处理您的命令并相应地生成或修改此XML。

## 项目结构

```
app/                  # Next.js App Router
  api/chat/           # 带AI工具的聊天API端点
  api/config/           # 配置API端点
  page.tsx            # 带DrawIO嵌入的主页面
components/           # React组件
  chat-panel.tsx      # 带图表控制的聊天界面
  chat-input.tsx      # 带文件上传的用户输入组件
  chat-example-panel.tsx # 快速示例面板
  settings-dialog.tsx # 设置对话框（AI提供商配置）
  history-dialog.tsx  # 图表版本历史查看器
  ui/                 # UI组件（按钮、输入框、卡片等）
contexts/             # React上下文提供者
  diagram-context.tsx # 全局图表状态管理
lib/                  # 工具函数和辅助程序
  ai-providers.ts     # 多提供商AI配置（支持Bedrock、OpenAI等）
  ai-config.ts        # AI配置管理
  tools.ts            # AI工具定义（图标库、Web搜索、内容提取）
  storage.ts          # 本地存储键管理
  system-prompts.ts   # 系统提示词
  cached-responses.ts # 缓存响应管理
  utils.ts            # XML处理和转换工具
public/               # 静态资源包括示例图片
docs/                 # 文档
  shape-libraries/    # 图标库文档（30+库：AWS、Azure、GCP等）
```
