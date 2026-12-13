const links = {
  mail: 'raymondtangzirui@163.com',
  github: 'https://github.com/RaymondTang2003',
  linkedin: 'https://www.linkedin.com/in/%E5%AD%90%E7%91%9E-%E6%B1%A4-b307393b4/',
  scholar: 'https://scholar.google.com/citations?user=YUqTZzoAAAAJ',
  academic: 'tangzirui@sjtu.edu.cn',
};

const topics = [
  ['Memory & environments', '记忆与环境'],
  ['Data agents', '数据智能体'],
  ['Surveys', '综述'],
];

const codeLinks = {
  1: 'OpenDataBox/Workspace-Bench',
  4: 'OpenDataBox/ST-Raptor',
  5: 'RaymondTang2003/Sheet-Raptor',
  7: 'OpenDataBox/MoDora',
  8: 'OpenDataBox/MoDora',
  9: 'opendatalab/MinerU',
  13: 'theseus-labs-rsi/awesome-rsi',
  14: 'OpenDataBox/awesome-data-llm',
  15: 'OpenDataBox/awesome-data-llm',
};

const projects = [
  {
    name: 'WorkMem',
    paper: 0,
    field: ['Agent memory', '智能体记忆'],
    question: [
      'How can an agent tell which past decisions still apply?',
      '智能体如何判断过去的决策，哪些今天依然有效？',
    ],
    intro: [
      'The same request can mean very different things after a team changes its plans. An agent may find both versions of a decision and still act on the wrong one.',
      '团队调整计划之后，同一句请求可能指向完全不同的任务。即使找到了两次决策的原文，智能体仍可能沿用已经过时的要求。',
    ],
    method: [
      'I model memory as an autoregressive process. Each update reconciles new evidence with what the agent already knows. A temporal graph connects messages, meetings and documents. Replaying work across days, weeks and months lets the agent revise an individual requirement while keeping other constraints intact.',
      '我把记忆建模为自回归过程，让新证据与已有的理解相互校验。通过时序图串联消息、会议和文档，再以日、周、月为尺度分层重放。这样，智能体可以修订一条特定需求，同时保留其余仍然有效的约束。',
    ],
    result: [
      'We built ProjectBench from 12 months of authorized Lark records. Each question pairs a real work episode with verified evidence. WorkMem scored 16.16 percentage points above the strongest baseline on the weighted score.',
      '我们基于经授权的 12 个月飞书工作记录构建了 ProjectBench。每个问题都对应真实工作片段和经过核验的证据。WorkMem 的加权得分比最强基线高出 16.16 个百分点。',
    ],
  },
  {
    name: 'Workspace-Bench',
    paper: 1,
    field: ['Agent evaluation', '智能体评测'],
    question: [
      'Can agents find their own way through a real workspace?',
      '把智能体放进真实的工作空间，它能自己找到完成任务所需的材料吗？',
    ],
    intro: [
      'Hand an agent a folder of carefully chosen files and you have already solved part of its job. In a real workspace it must discover which files matter, where they came from and how they fit together.',
      '如果事先把所有相关文件交给智能体，人已经替它完成了一部分工作。在真实的工作空间里，它得自己发现哪些文件有用、它们来自哪里，又相互如何依赖。',
    ],
    method: [
      'I designed tasks around file dependencies and built an evaluation framework with annotated dependency graphs and criteria for the final deliverable. We tested different models and agent frameworks in complete workspaces.',
      '我围绕文件之间的依赖设计任务，建立人工标注的依赖图和交付物评分细则，在完整的工作空间中比较不同模型与智能体框架的表现。',
    ],
    result: [
      'Agents often found a relevant document yet struggled to trace a claim to its original source or reconcile evidence across formats. The best agent scored 68.7%, compared with 80.7% for domain experts using tools.',
      '智能体常能找到相关文件，却在追溯信息来源、整合不同格式的证据时遇到困难。最优智能体得分为 68.7%，使用工具的领域专家为 80.7%。',
    ],
    demo: 'https://workspace-bench.github.io/',
  },
  {
    name: 'Sheet-Raptor',
    paper: 5,
    field: ['Data agents', '数据智能体'],
    question: [
      'What gets lost when a spreadsheet becomes a list of rows?',
      '当一张表被拆成一行行文本，哪些信息丢失了？',
    ],
    intro: [
      'A number in a spreadsheet may depend on several levels of headers and a business rule buried in another file. A row on its own rarely tells the full story.',
      '电子表格里一个数字的含义，可能取决于多层表头，以及另一份文件中的业务规则。单独检索一行很容易丢失这些关系。',
    ],
    method: [
      'I designed retrieval that uses table structure to rewrite a query and follow related entities across spreadsheets, documents and slides. The agent folds repetitive regions for visual reasoning, then runs calculations on the original cell ranges.',
      '我设计了结构感知的检索方法，利用表头和单元格内容改写查询，沿关联实体在表格、文档和幻灯片之间搜索。智能体在折叠重复区域的视图中理解布局，在原始单元格上执行计算。',
    ],
    result: [
      'Removing context retrieval reduced cross-file question answering accuracy by 30.21 percentage points on ContextSheetBench. Even with retrieval, a single vision-language model call struggled with tasks that needed code execution.',
      '在 ContextSheetBench 上，移除上下文检索后，跨文件问答准确率下降 30.21 个百分点。保留检索时，仅调用一次视觉语言模型仍然难以完成需要代码执行的任务。',
    ],
  },
];

const journey = [
  [
    'bytedance',
    'Nov 2025 – Dec 2026',
    '2025.11 – 2026.12',
    'ByteDance · Feishu / Lark',
    '字节跳动 · 飞书',
    'Context & Memory',
    '上下文与记忆',
    'Built tools for cross-file reasoning, designed evaluations in full workspaces and studied how agents update memory as team decisions change.',
    '开发跨文件推理工具，设计完整工作空间中的评测，研究智能体如何随团队决策的演变更新记忆。',
  ],
  [
    'shanghai-ai-lab',
    'Jun – Nov 2025',
    '2025.06 – 2025.11',
    'Shanghai AI Laboratory',
    '上海人工智能实验室',
    'MinerU',
    'MinerU',
    'Combined visual embeddings and OCR disagreement to mine challenging pages. Trained a pre-annotation model with GRPO and adapted OCR training to Transformers and Megatron.',
    '结合视觉嵌入与 OCR 预测差异发现难例，使用 GRPO 训练预标注模型，并将 OCR 模型适配到 Transformers 与 Megatron。',
  ],
  [
    'modelbest',
    'Jul – Dec 2024',
    '2024.07 – 2024.12',
    'ModelBest',
    '面壁智能',
    'Data Intelligence',
    '数据智能',
    'Built data cleaning and synthesis pipelines for MiniCPM, then fine-tuned models and ran ablations on domain-specific training data.',
    '为 MiniCPM 构建数据清洗和合成管线，围绕垂直领域训练数据进行模型微调和消融实验。',
  ],
  [
    'sjtu',
    '2025 – Present',
    '2025 – 至今',
    'Shanghai Jiao Tong University',
    '上海交通大学',
    'PhD student · Computer Science and Technology',
    '计算机科学与技术 · 博士研究生',
  ],
  [
    'northeastern',
    '2021 – 2025',
    '2021 – 2025',
    'Northeastern University, China',
    '东北大学',
    'B.S. in Software Engineering · GPA rank 1/538',
    '软件工程学士 · 绩点排名 1/538',
  ],
];

const honors = [
  [
    '2026',
    'Outstanding Student Scholarship, Shanghai Jiao Tong University',
    '上海交通大学研究生优秀奖学金',
  ],
  ['2024', 'Baogang Outstanding Student Scholarship, Grand Prize', '宝钢优秀学生特等奖'],
  ['2022 – 2024', 'National Scholarship, three consecutive years', '连续三年获得国家奖学金'],
];
