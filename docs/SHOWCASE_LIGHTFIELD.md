# 红青折射光带 Hero

2026-12-15。用户明确指定采用[Raycast当前首页](https://www.raycast.com/)的Hero视觉，覆盖之前三个候选待选的决定。

实际查看原站首屏及鼠标响应：满屏实时Canvas、红色斜向平行光带、浅色／冷青边缘、暗部颗粒与缓慢光影。Design Collector以本地独立编写的WebGL shader复现这个方向，保留自己的名称、FOLIO、44／30px字号与完整独屏；没有引入原站的Logo、文案、脚本或远程纹理。这里是视觉复现，不宣称使用了原站源码。

`showcase/hero-scene.mjs`只有一张全屏平面，程序化生成光带、边缘折射、静态细颗粒、时间与指针响应。上限约30fps，DPR限制1.5／窄屏1.25；离屏／后台／显式暂停／减少动态效果停止自动更新。滚动只传递本页进度。尺寸读取布局盒，避免滚动scale影响重绘尺寸。

`showcase/media/hero-lightfield.jpg`是真实1600×900渲染后备，配套origin.json记录来源；`scripts/media/create_hero_poster.mjs`可复做。没有WebGL仍显示该图与产品入口，背景未能初始化也不遮挡内容。

此前已授权的3.5秒功能轮播、鼠标倾斜／按钮反馈、滚动遮罩／影片与标志缩放一并保留。主应用、80条数据、FOLIO／B入场和视频内容未改。三个候选保留历史，并继续从dist排除。

本地五档完整浏览器流程见`.showcase-qa/showcase-v5/results.json`；红／青像素、真实帧变化、暂停忽略指针、桌面／手机文字背景对比见`lightfield-results.json`。对比检查在隐藏文字后对其实际区域采样最亮背景，大字至少3:1、正文至少4.5:1；首次发现亮边降低标题对比，已扩大自然暗区修复。仅Chrome尺寸仿真，不等同真实手机、Safari或所有GPU。

当前发布提交与匿名公网结果见`PUBLISHING.md`，所有源码、素材和截图均保留在本项目。
