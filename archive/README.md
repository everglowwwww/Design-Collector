# 历史工具归档

当前使用方式见根目录 README。历史视觉方案见[展示素材归档](展示素材/README.md)，对外分享请使用[当前交付版](../展示素材/素材说明.md)。

- `agent-skill/`：整理前的 Aura Collector / CatPaw Skill、配置、Python 注入脚本及 JSON 格式规范。原文件只移动，不改写。
- `agent-skill/config.json` 保留旧电脑绝对路径，仅作历史记录；本机启动器不会读取它。不要直接用它覆盖当前项目路径。
- `qa/verify_showcase.cjs`：旧 12 卡界面的浏览器测试快照，不能用于验收当前素材库，不把历史通过数量算作当前结果。

旧 Python 注入工具仍可从项目根目录显式使用：

```sh
python3 archive/agent-skill/scripts/inject_component.py \
  --library library/component-library.html \
  --list
```

它维护 `library/legacy-components.js` 中的原始组件，不是网页“我添加的”数据入口。日常收录应使用网页并保存到 `data/collection.json`。

原 Skill 内部的相对文件关系一并保留。把此 Skill 安装到其他工具或继续使用自动采集流程时，仍需明确真实项目路径、可用工具与来源授权；归档存在不等于该自动流程已经在本网页中实现。
