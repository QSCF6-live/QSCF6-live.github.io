# BOSS智能筛选

条件可解释、数字可核对、过程可追溯的 AI 招聘筛选助手。

官网：<https://qscf6-live.github.io/>

## 它能做什么

- 按统一配置筛选候选人，试跑与批量跑使用同一份标准。
- 自动核对年限、空档与多版简历差异，不把数字判断交给模型。
- 每条结论都能回看原文依据，疑点进入“待人工核实”。
- 达标候选人才会收到招呼，已打招呼的人不会重复打扰。
- 每批自动生成复盘报告，支持回填面试结果。
- 程序与密钥保存在本机，安装包不包含 `.env` 或私钥。

## 下载

| 平台 | 安装包 | 说明 |
|---|---|---|
| macOS | [安装向导 PKG](https://github.com/QSCF6-live/QSCF6-live.github.io/releases/download/v1.0.6/BOSS.1.0.6-mac-installer.pkg) · [DMG](https://github.com/QSCF6-live/QSCF6-live.github.io/releases/download/v1.0.6/BOSS.1.0.6-arm64.dmg) | 安装向导可自选安装位置并创建桌面快捷方式；仅支持 Apple Silicon（M 系列） |
| Windows | [EXE](https://github.com/QSCF6-live/QSCF6-live.github.io/releases/download/v1.0.6/BOSS.1.0.6-win64.exe) | 中文安装向导，可自选安装位置并创建桌面快捷方式；64 位，支持 Windows 10 / 11 |

最新版本：**v1.0.6 安装向导版**。完整发布信息见 [Releases](https://github.com/QSCF6-live/QSCF6-live.github.io/releases)。

## 3 天免费体验

装好后打开程序的「授权」页，点「免费领取 3 天体验」即可 —— **不用注册、不用手机号**，自动领取一个绑定本机的体验码。领取时需要联网一次，之后全程离线可用。一台电脑只能领一次。

## 使用前说明

- 应用免费；AI/OCR 服务使用你自己的密钥，可能产生第三方费用。
- 首次打开按应用内向导完成密钥、岗位和筛选条件配置。
- macOS 未做付费签名，如被拦截请右键选择“打开”。
- Windows 如遇 SmartScreen，请确认来源后选择“仍要运行”。

## 隐私与数据

程序运行在你自己的电脑上，配置与 API 密钥保存在本机。简历在本机完成解析与预处理；仅在调用 AI 判断时，向你所配置的服务发送当次需要判断的内容。

## 常见问题

**会不会重复打招呼？**  
不会。名单与材料库都会记录已打招呼状态，重投简历只会重新评估。

**AI 判错了怎么办？**  
每条结论都能查看依据；年限不符、多版简历冲突、结论与原文矛盾都会进入待人工核实。

**筛选条件可以自己改吗？**  
可以。修改 `config/screening-criteria.md` 后，下次运行生效。

## 联系

- GitHub：<https://github.com/QSCF6-live/QSCF6-live.github.io>
- 邮箱：`a1207379244@163.com`
- 微信：`a1207379244`

---

本工具为独立产品，与 BOSS 直聘官方无关联。
