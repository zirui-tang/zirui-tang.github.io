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
    notes: [
      [
        "Which rule changed?",
        "究竟是哪条要求变了？",
        "A team asks an agent to revise a paper. The latest review changes the research objective, but the original disclosure policy still applies. Reading only the newest message would lose that policy. Following the original brief would preserve the wrong objective.",
        "团队要求智能体修改论文。最新评审改变了研究目标，原有的披露限制却依然有效。只看最近的消息，会遗漏限制。照搬最初的方案，又会写错研究目标。",
      ],
      [
        "Reconstructing the decision",
        "还原决策过程",
        "I connect messages, meeting records and documents in a temporal graph. Daily replay reconstructs individual decisions. Weekly replay links related work, and overlapping monthly windows reconnect projects that cross calendar boundaries. Each proposed memory carries its source and the conditions under which it applies.",
        "我把消息、会议记录和文档串成时序图。按日重放找出具体决策，按周重放关联分散的工作，再用相互重叠的月度窗口接续跨月项目。每条候选记忆都带有来源和适用条件。",
      ],
      [
        "What the agent carries forward",
        "让记忆随工作演化",
        "I model an update as a function of the previous memory and new evidence. A review can replace the objective while preserving the disclosure rule. The agent can start with a compact summary, expand a disputed decision back to its source, then incorporate confirmed outcomes into the next update.",
        "我把记忆更新建模为自回归过程，结合上一时刻的记忆与新增证据，决定哪些内容需要保留、修订或作废。比如只替换研究目标，继续沿用披露限制。执行任务时，智能体可以从摘要逐步回溯到原始证据，再把已确认的结果带入下一轮更新。",
      ],
      [
        "Testing memory on future tasks",
        "用后续任务检验记忆",
        "We built ProjectBench from 12 months of authorized work records. Its 41 questions test whether an agent can recover the requirements in force at the time of a later task. WorkMem scored 72.16% on the weighted rubric, 16.16 percentage points above Mem++. The gap between the two participants’ results also shows why the histories behind individual tasks matter.",
        "我们基于 12 个月的授权工作记录构建了 ProjectBench。41 个问题考察智能体在执行后续任务时，能否推断当时真正生效的要求。WorkMem 加权得分为 72.16%，比最强基线 Mem++ 高 16.16 个百分点。两位参与者的结果差异也提醒我们，理解任务难度需要回到具体的工作历史。",
      ],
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
    notes: [
      [
        "Two files, both marked “Final”",
        "两份文件都叫“最终版”",
        "Suppose an agent is asked to revise a sales plan. It finds two PDFs marked “Final,” dated June 18 and June 19. Both match the request. Before editing, the agent needs to establish which version replaced the other and where the figures came from. Handing it a curated folder would resolve much of that uncertainty in advance.",
        "假设智能体要更新一份销售计划。它找到两份都标为“最终版”的 PDF，日期分别是 6 月 18 日和 19 日。两份都与任务相关，但动笔之前还要判断哪份取代了哪份，数据又出自哪里。若事先把正确文件挑好交给它，评测就跳过了这些关键判断。",
      ],
      [
        "Designing tasks around dependencies",
        "围绕依赖关系设计任务",
        "I helped design tasks in complete workspaces and annotated the links between files. A semantic link explains why a pricing sheet matters to the plan. A lineage link captures how a draft, a revision and an approved version relate to one another. These relations give us a reference for diagnosing where an agent lost the thread.",
        "我参与设计了在完整工作空间中执行的任务，并标注文件间的依赖。语义关系解释一张价格表为何与销售计划相关，版本沿革则说明草稿、修订稿和审批稿如何衔接。这些关系让我们能定位智能体究竟在哪一步偏离了正确的证据链。",
      ],
      [
        "Scoring the deliverable",
        "检查最终交付物",
        "For each task we paired a reference dependency graph with criteria for the finished work. We can ask separately whether the agent found the supporting files, understood which evidence applied, and carried that evidence into the output. A correct file search can still lead to a plan built on obsolete figures.",
        "我们为每个任务配套构建了参考依赖图和交付物评分细则。这样可以分别检查智能体是否发现了材料、是否理解证据的适用范围，以及是否把它用到最终结果中。即使搜索命中了正确文件，写出的计划仍可能引用过期数字。",
      ],
      [
        "What the evaluation revealed",
        "评测发现",
        "Across 28 model and agent configurations on Workspace-Bench Lite, the mean rubric pass rate was 47.4%, compared with 80.7% for people working with tools. Tracing sources across file formats and distinguishing versions remained difficult even when the right documents appeared in search results.",
        "在 Workspace-Bench Lite 上，28 种模型与智能体框架组合的评分项平均通过率为 47.4%，使用工具的人类对照组为 80.7%。即使正确文档已经出现在搜索结果中，跨格式追溯来源、区分版本仍然是难点。",
      ],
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
    notes: [
      [
        "Where does the price come from?",
        "单价藏在哪张表里？",
        "A project manager wants the total cost of ground treatment. The summary sheet records quantities, a separate workbook lists prices, and labor rates appear in another table. A search for “ground treatment” may find the right row without revealing its unit, the applicable price or the header that defines it.",
        "项目经理想算地基处理的总费用。汇总表记录工程量，另一份工作簿给出项目单价，人工费率又在第三张表里。关键词搜索可以命中“地基处理”这一行，却未必能找回它的计量单位、适用单价和多级表头。",
      ],
      [
        "Preserving the structure of a sheet",
        "先看清表格结构",
        "I worked on retrieval that starts with table boundaries, merged cells and header hierarchies. The agent folds repetitive regions into a compact visual view while retaining the original cell ranges. It can inspect a large sheet without losing the connection between a number and the header that gives it meaning.",
        "我从表格区域、合并单元格和层级表头入手设计检索。智能体将结构重复的区域折叠为紧凑的视觉视图，同时保留原始单元格范围。这样既能浏览大表，又能沿表头找回一个数字的具体含义。",
      ],
      [
        "Following the evidence across files",
        "跨文件补全计算依据",
        "The agent rewrites the request with labels and entities from the current sheet, searches related tables, and refines the query as it discovers missing inputs. For the cost estimate, it selects the relevant rows, matches labor rates to items, then runs the calculation on the original ranges.",
        "智能体用当前表里的名称和实体改写问题，检索关联表，再根据缺失项继续查找。以工程报价为例，它先筛出相关工程项，把人工费率与项目逐一对齐，最后在原始单元格范围上执行计算。",
      ],
      [
        "Is retrieval doing useful work?",
        "检索到底贡献了多少？",
        "On the inter-file portion of ContextSheetBench, removing context retrieval dropped the score from 46.76% to 16.55%. The 30.21 percentage point gap isolates the value of retrieving missing context. Tasks involving calculations still require the agent to select the correct cells and execute the computation.",
        "在 ContextSheetBench 的跨文件任务中，移除上下文检索后，得分从 46.76% 降至 16.55%，相差 30.21 个百分点。这个消融实验量化了检索缺失上下文的作用。对于计算任务，智能体还必须正确选取单元格并执行运算。",
      ],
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
