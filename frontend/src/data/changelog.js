export const changelog = [
  {
    "version": "3.4.1",
    "date": "2026-12-13",
    "changes": {
      "zh-CN": [
        "将查看、打开和修改缓存目录限制为宿主机访问，其他设备不再显示缓存管理入口",
        "上传接口不再返回服务器本地文件路径，保留附件下载地址"
      ],
      "en": [
        "Restricted viewing, opening, and changing the cache directory to the host device and hid the controls from other devices",
        "Removed server-local file paths from upload responses while keeping attachment download URLs"
      ],
      "ar": [
        "قصر عرض مجلد التخزين المؤقت وفتحه وتغييره على الجهاز المضيف وإخفاء أدوات إدارته عن الأجهزة الأخرى",
        "إزالة مسارات الملفات المحلية على الخادم من استجابات الرفع مع الإبقاء على روابط تنزيل المرفقات"
      ]
    }
  },
  {
    "version": "3.4.0",
    "date": "2026-12-08",
    "changes": {
      "zh-CN": [
        "公共中转站固定在侧边栏首位，并使用深一度的蓝色卡片与普通房间区分",
        "普通房间支持置顶和取消置顶，置顶偏好保存在当前浏览器，取消后按最新消息归位"
      ],
      "en": [
        "Kept the Public Transfer Hub first in the sidebar and gave it a distinct blue card",
        "Added room pinning and unpinning, with preferences saved in the current browser and unpinned rooms sorted by their latest messages"
      ],
      "ar": [
        "إبقاء مركز النقل العام أولاً في الشريط الجانبي وتمييزه ببطاقة زرقاء",
        "إضافة تثبيت الغرف وإلغاء تثبيتها مع حفظ التفضيلات في المتصفح الحالي وترتيب الغرف بعد إلغاء تثبيتها حسب أحدث رسائلها"
      ]
    }
  },
  {
    "version": "3.3.0",
    "date": "2026-12-08",
    "changes": {
      "zh-CN": [
        "新增 chattransfer reset 命令，清除实例的房间、聊天记录和可确认归属的附件，并恢复默认配置",
        "重置前可预览清理范围，运行中的实例受到保护，设备重新连接后会清理旧聊天缓存"
      ],
      "en": [
        "Added the chattransfer reset command to clear instance rooms, chat history, and verified attachments and restore default settings",
        "Reset supports previewing the cleanup, protects running instances, and clears stale chat cache when devices reconnect"
      ],
      "ar": [
        "إضافة أمر chattransfer reset لحذف غرف المثيل وسجل محادثاته والمرفقات التي تم التحقق من ملكيتها واستعادة الإعدادات الافتراضية",
        "يدعم أمر إعادة الضبط معاينة العناصر المراد حذفها ويحمي المثيلات قيد التشغيل ويمسح ذاكرة المحادثات القديمة عند إعادة اتصال الأجهزة"
      ]
    }
  },
  {
    "version": "3.2.0",
    "date": "2026-11-22",
    "changes": {
      "zh-CN": [
        "新增附件内容预览，支持文本、源码、配置文件、PDF 和常见音视频",
        "新增语法高亮与 Markdown 阅读模式，支持搜索和复制原文",
        "新增文本消息全屏阅读，可按需选择渲染模式并复制或生成二维码",
        "优化文件消息展示，独立显示格式和大小，支持音频原位播放和视频弹窗播放",
        "修复 LOG、CJS 等文件拖拽时被误判为文件夹的问题，并保留空文件大小"
      ],
      "en": [
        "Added attachment previews for text, source code, configuration files, PDFs, and common audio and video formats",
        "Added syntax highlighting and Markdown reading modes with search and source-text copying",
        "Added a fullscreen text message reader with opt-in rendering, original-text copying, and QR code generation",
        "Improved file messages with separate format and size labels, inline audio playback, and video playback dialogs",
        "Fixed dragged files such as LOG and CJS being mistaken for folders and preserved empty-file sizes"
      ],
      "ar": [
        "إضافة معاينة المرفقات للنصوص والشيفرات وملفات الإعداد وملفات PDF وتنسيقات الصوت والفيديو الشائعة",
        "إضافة تلوين الصياغة ووضع قراءة Markdown مع البحث ونسخ النص الأصلي",
        "إضافة قارئ رسائل نصية بملء الشاشة مع عرض اختياري ونسخ النص الأصلي وإنشاء رموز QR",
        "تحسين رسائل الملفات بعرض التنسيق والحجم بشكل مستقل وتشغيل الصوت داخل الرسالة والفيديو في نافذة معاينة",
        "إصلاح اعتبار الملفات المسحوبة مثل LOG وCJS مجلدات مع الاحتفاظ بأحجام الملفات الفارغة"
      ]
    }
  },
  {
    version: '3.1.4',
    date: '2026-11-14',
    changes: {
      'zh-CN': [
        '公共中转站会话新增消息保留时间提示，显示保留周期和自动清理状态'
      ],
      en: [
        'Added message-retention information to the Public Transfer Hub conversation item, including the retention period and automatic cleanup status'
      ],
      ar: [
        'إضافة معلومات الاحتفاظ بالرسائل إلى عنصر مركز النقل العام، بما في ذلك مدة الاحتفاظ وحالة التنظيف التلقائي'
      ]
    }
  },
  {
    version: '3.1.3',
    date: '2026-11-13',
    changes: {
      'zh-CN': [
        '修复粘贴文件后发送按钮持续转圈、无法继续发送的问题'
      ],
      en: [
        'Fixed the send button remaining in a loading state and preventing further sends after pasting a file'
      ],
      ar: [
        'إصلاح بقاء زر الإرسال في حالة تحميل ومنع الإرسال بعد لصق ملف'
      ]
    }
  },
  {
    version: '3.1.2',
    date: '2026-11-13',
    changes: {
      'zh-CN': [
        '更新工具与官网 logo 为新版设备互传图标',
        '修复设备在离线防抖窗口内快速重连时偶发显示离线的问题'
      ],
      en: [
        'Updated the app and website logos with the new device-transfer icon',
        'Fixed intermittent offline status when a device reconnects during the offline debounce window'
      ],
      ar: [
        'تحديث شعار التطبيق والموقع بأيقونة نقل الأجهزة الجديدة',
        'إصلاح ظهور حالة عدم الاتصال أحيانًا عند إعادة اتصال الجهاز خلال فترة تأخير عدم الاتصال'
      ]
    }
  },
  {
    version: '3.1.1',
    date: '2026-11-12',
    changes: {
      'zh-CN': [
        '修复文件或图片消息复制时得到相对地址的问题，现在会复制当前服务下的完整 URL'
      ],
      en: [
        'Fixed copied file and image messages returning relative paths; complete URLs under the current service origin are now copied'
      ],
      ar: [
        'إصلاح نسخ رسائل الملفات والصور بعناوين نسبية؛ أصبح النسخ يستخدم عنوان URL كاملاً ضمن أصل الخدمة الحالي'
      ]
    }
  },
  {
    version: '3.1.0',
    date: '2026-11-11',
    changes: {
      'zh-CN': [
        '软件启动后直接进入公共中转站，桌面端自动打开居中邀请弹窗，手机端按需打开',
        '新增更大的二维码、全屏预览、设备在线状态切换和响应式设备列表',
        '统一公共中转站与普通房间的邀请弹窗，支持房间码、复制邀请链接和房主重新生成房间码',
        '新增房间级自动清理策略，房主可选择 7 天、30 天或永久保留',
        '会话列表仅在收到或成功发送新消息时置顶，并补充完整阿拉伯语界面与 RTL 支持',
        '新建房间支持随机生成名称，并完善设备标识、历史迁移与回归测试'
      ],
      en: [
        'Launch directly into the Public Transfer Hub, with the centered invitation dialog auto-opened on desktop and on demand on mobile',
        'Added larger QR codes, full-screen preview, toggleable device presence, and responsive device lists',
        'Unified invitation dialogs for the public hub and regular rooms, including room codes, invite links, and owner-only code regeneration',
        'Added per-room auto-cleanup policies with 7-day, 30-day, and permanent retention options',
        'Conversation ordering now changes only on received or successfully sent messages, with full Arabic UI and RTL support',
        'Added random room-name generation, clearer device labels, and expanded migration and regression coverage'
      ],
      ar: [
        'بدء التشغيل مباشرة داخل مركز النقل العام مع فتح نافذة الدعوة تلقائيًا على سطح المكتب وعند الطلب على الهاتف',
        'إضافة رموز QR أكبر ومعاينة بملء الشاشة وتبديل حالة الأجهزة وقوائم أجهزة متجاوبة',
        'توحيد نوافذ الدعوة لمركز النقل العام والغرف العادية مع رمز الغرفة ورابط الدعوة وإعادة إنشاء الرمز للمالك فقط',
        'إضافة سياسات تنظيف تلقائي لكل غرفة مع خيارات 7 أيام و30 يومًا والاحتفاظ الدائم',
        'أصبح ترتيب المحادثات يتغير فقط عند استلام رسالة أو إرسالها بنجاح، مع واجهة عربية كاملة ودعم RTL',
        'إضافة توليد أسماء غرف عشوائية وتحسين تعريف الأجهزة وتوسيع اختبارات الترحيل والانحدار'
      ]
    }
  },
  {
    version: '3.0.2',
    date: '2026-11-09',
    changes: {
      'zh-CN': [
        '修复 Windows 打开缓存目录时目录已成功打开但仍提示“打开失败”的问题'
      ],
      en: [
        'Fixed a false “open failed” error on Windows when Explorer successfully opened the cache folder'
      ]
    }
  },
  {
    version: '3.0.1',
    date: '2026-11-08',
    changes: {
      'zh-CN': [
        '新增匿名使用统计：装机量、宿主活跃、宿主下用户数及消息类型分布',
        '官方安装包默认启用匿名统计，可通过 --no-telemetry 或 CHATTRANSFER_TELEMETRY=off 关闭',
        '优化启动日志，集中展示运行时、监听地址、数据目录、缓存目录和保留策略',
        '修复遥测队列在首批发送后额外等待 5 秒的问题，并提升端到端测试稳定性'
      ],
      en: [
        'Added anonymous usage metrics for installations, active hosts, users per host, and message-type distribution',
        'Enabled anonymous telemetry by default in official packages, with opt-out via --no-telemetry or CHATTRANSFER_TELEMETRY=off',
        'Improved startup logs to show runtime, listen address, data directory, cache directory, and retention policy',
        'Fixed an extra 5-second telemetry queue wait after the first batch and stabilized E2E test teardown'
      ]
    }
  },
  {
    version: '3.0.0',
    date: '2026-11-07',
    changes: {
      'zh-CN': [
        '新增多房间会话：支持创建房间、二维码或房间码加入、无刷新切换，并按房间隔离消息、附件和在线状态',
        '新增完整房间生命周期：成员退出、房主解散、房主自动移交，最后一名成员退出后自动清理',
        '默认房间升级为“公共大厅”，增加公共标识，并禁止改名、退出和解散',
        '普通房间支持闲置自动删除，默认 7 天，可通过启动参数或环境变量调整或关闭',
        '公共大厅支持消息和附件保留期限，并将服务器清理权限收紧到实例管理员',
        '优化房间邀请、房间名同步、在线人数统计和房间内批量下载隔离',
        '修复 iOS 会话高亮异常，以及移动端锁屏解锁后使用旧房间码重连失败的问题',
        '新增 SQLite 迁移、房间生命周期、保留策略和配置回归测试'
      ],
      en: [
        'Added multi-room conversations with room creation, QR or room-code joining, seamless switching, and isolated messages, files, and presence',
        'Added the full room lifecycle: member leave, owner dissolution, automatic owner transfer, and cleanup after the last member leaves',
        'Upgraded the default room to the Public Lobby with a public badge and disabled rename, leave, and dissolve actions',
        'Added configurable idle-room deletion, enabled by default after 7 days and adjustable or disabled through CLI options or environment variables',
        'Added Public Lobby message and attachment retention, with server cleanup restricted to the instance administrator',
        'Improved room invitations, room-name synchronization, online counts, and batch-download isolation',
        'Fixed iOS room highlighting and mobile reconnects failing with stale room codes after screen unlock',
        'Added SQLite migration, room lifecycle, retention policy, and configuration regression tests'
      ]
    }
  },
  {
    version: '2.0.18',
    date: '2026-11-01',
    changes: {
      'zh-CN': [
        '新增批量下载附件：可从常用功能选择全部附件，或直接在消息中多选图片和文件下载',
        '支持附件预览、筛选、全选及 ZIP 打包下载',
        '修复桌面端刚上传文件因临时消息 ID 无法批量下载的问题，并兼容历史临时 ID',
        '修复版本更新记录关闭后切换语言无法再次打开的问题',
        '版权与版本信息支持跳转 GitHub 仓库，并新增项目 Star 引导'
      ],
      en: [
        'Added batch attachment downloads from Tools, with inline multi-select for image and file messages',
        'Added attachment previews, filtering, select all, and ZIP generation',
        'Fixed batch downloads for newly uploaded desktop files that used temporary message IDs, with compatibility for legacy IDs',
        'Fixed the changelog dialog failing to reopen after closing it and switching languages',
        'Copyright and version info now link to the GitHub repository, with a low-intrusion Star entry'
      ]
    }
  },
  {
    version: '2.0.17',
    date: '2026-10-29',
    changes: {
      'zh-CN': [
        '修复首页和常用功能底部版权信息显示为空的问题',
        '优化版本信息加载，避免重复请求'
      ],
      en: [
        'Fixed blank copyright text on the home page and Tools drawer',
        'Optimized version info loading to avoid duplicate requests'
      ]
    }
  },
  {
    version: '2.0.16',
    date: '2026-10-27',
    changes: {
      'zh-CN': [
        '修复旧版 Linux glibc 环境下 SQLite 原生模块无法加载的问题',
        '恢复对旧版企业 Linux 发行版的兼容性',
        '锁定 SQLite 与预编译安装工具的兼容版本'
      ],
      en: [
        'Fixed the SQLite native module failing to load on Linux distributions with older glibc versions',
        'Restored compatibility with older enterprise Linux distributions',
        'Pinned compatible SQLite and prebuild-install versions'
      ]
    }
  },
  {
    version: '2.0.15',
    date: '2026-10-27',
    changes: {
      'zh-CN': [
        '修复服务重启后文件消息无法展示和打开的问题',
        '修复同一浏览器重启后用户 ID 变化，导致自己发送的消息显示为收到消息的问题',
        '修复 pin 消息时聊天窗口自动滚动到底部的问题'
      ],
      en: [
        'Fixed file messages failing to display and open after a service restart',
        'Fixed user IDs changing in the same browser after a restart, which made sent messages appear as received',
        'Fixed the chat window scrolling to the bottom when pinning a message'
      ]
    }
  },
  {
    version: '2.0.14',
    date: '2026-10-21',
    changes: {
      'zh-CN': [
        '修复 Node.js 22 下 npm 安装失败的问题',
        '升级 SQLite 原生模块到 6.0.1，优先使用兼容新 Node 的预编译二进制',
        'npm 运行环境最低要求调整为 Node.js 20.17'
      ],
      en: [
        'Fixed npm installation failures on Node.js 22',
        'Upgraded the SQLite native module to 6.0.1 for compatible prebuilt binaries',
        'Updated the npm runtime requirement to Node.js 20.17 or later'
      ]
    }
  },
  {
    version: '2.0.13',
    date: '2026-10-20',
    changes: {
      'zh-CN': [
        '修复缓存目录可设置为文件系统根目录的安全问题',
        '缓存目录校验会拒绝受保护目录及其父级，并解析符号链接真实路径',
        '静态文件服务仅暴露缓存目录下的 files 子目录',
        '保存缓存目录配置前增加写入权限校验',
        '启动时校验已保存缓存目录，不安全时自动回退默认目录'
      ],
      en: [
        'Fixed a security issue that allowed the filesystem root to be used as the cache folder',
        'Cache path validation now rejects protected directories and their parents, and resolves symlink targets',
        'Static file serving is now restricted to the files subdirectory of the cache folder',
        'Cache folder write access is verified before saving the configuration',
        'The saved cache folder is validated at startup and falls back to the default folder when unsafe'
      ]
    }
  },
  {
    version: '2.0.12',
    date: '2026-10-19',
    changes: {
      'zh-CN': [
        '优化首次启动流程：自动生成默认昵称并直接进入聊天，无需手动填写',
        '保留常用功能中的昵称修改入口，修改后仍会保存并同步'
      ],
      en: [
        'Improved first-run onboarding by generating a default nickname automatically and entering chat without manual input',
        'Kept nickname editing in Tools, so users can still change and sync their nickname anytime'
      ]
    }
  },
  {
    version: '2.0.11',
    date: '2026-10-18',
    changes: {
      'zh-CN': [
        '修复 CLI 默认端口被误判为显式指定的问题，端口不可用时恢复自动递增重试',
        '默认端口从 55555 调整为 55556，避开 macOS 系统保留端口',
        'CLI 启动失败时返回非零退出码，便于脚本和自动化流程判断'
      ],
      en: [
        'Fixed the CLI treating the default port as explicitly specified, restoring automatic incremental retry when the port is unavailable',
        'Changed the default port from 55555 to 55556 to avoid a macOS system-reserved port',
        'CLI startup failures now return a non-zero exit code for scripts and automation'
      ]
    }
  },
  {
    version: '2.0.10',
    date: '2026-10-18',
    changes: {
      'zh-CN': [
        '新增 npm 分发方式：支持 npx chattransfer 和 npm install -g chattransfer',
        '新增 CLI 参数：--host、--port、--data-dir、--public-url、--no-browser、--version、--help',
        '新增 npm 自动发布流程，发布前自动测试、构建前端并校验包内容',
        '优化 npm 运行时数据目录，配置、上传文件和 SQLite 数据不再写入全局包目录',
        '修复 Linux 无桌面环境启动兼容性，并支持通过 xdg-open 打开浏览器和缓存目录'
      ],
      en: [
        'Added npm distribution with npx chattransfer and npm install -g chattransfer',
        'Added CLI options: --host, --port, --data-dir, --public-url, --no-browser, --version, and --help',
        'Added an automated npm publication workflow that tests, builds the frontend, and verifies package contents before publishing',
        'Improved npm runtime data directories so configuration, uploads, and SQLite data are no longer written to the global package directory',
        'Fixed headless Linux startup compatibility and enabled xdg-open support for browsers and cache folders'
      ]
    }
  },
  {
    version: '2.0.9.3',
    date: '2026-10-11',
    changes: {
      'zh-CN': [
        '新增服务端 SQLite 聊天历史：群聊和私聊消息落盘，新设备与离线设备上线后可同步历史',
        '新增历史消息游标增量同步与消息去重，修复历史文本气泡空白问题',
        '新增「清空我的本地记录」和「清空服务器会话历史」，后者会删除会话消息及关联文件',
        '优化发布流程：SQLite 原生模块随包发布，并在 macOS/Windows 原生环境打包'
      ],
      en: [
        'Added server-side SQLite chat history: group and private messages are persisted, so new and offline devices can sync history after coming online',
        'Added cursor-based incremental history sync and message deduplication, and fixed blank text bubbles for restored messages',
        'Added "Clear my local history" and "Clear server conversation history"; the latter removes conversation messages and related files',
        'Improved release packaging: the SQLite native module is bundled and packages are built on native macOS/Windows runners'
      ]
    }
  },
  {
    version: '2.0.9.2',
    date: "2026-10-09",
    changes: {
      "zh-CN": [
        "开源源码仓库，新增三语 README、MIT License、贡献指南和开发文档",
        "修复 CI 测试依赖安装顺序，确保测试先安装前端依赖"
      ],
      en: [
        "Open-source source repository with trilingual README, MIT License, contribution guide, and development docs",
        "Fix CI dependency installation order so frontend dependencies are installed before tests"
      ]
    }
  },
  {
    version: '2.0.9.1',
    date: '2026-08-25',
    changes: {
      'zh-CN': [
        '新增自定义缓存目录：可在设置中修改缓存（上传文件）目录，支持迁移已有文件，重启后生效',
        '缓存路径区域显示「自定义」标识，区分默认与自定义路径'
      ],
      en: [
        'Added custom cache folder: change the cache (uploads) folder in Settings, with optional file migration, applied after restart',
        'Cache path now shows a "(custom)" tag to distinguish custom paths from the default'
      ]
    }
  },
  {
    version: '2.0.9.0',
    date: '2026-08-08',
    changes: {
      'zh-CN': [
        '新增自定义昵称功能：登录时可输入昵称，聊天中可随时修改，所有端实时同步',
        '新增自定义群名称功能：任意成员可修改群名称，所有端实时同步',
        '新增用户 IP 显示：每条消息发送者昵称下方显示其局域网 IP 地址',
        '新增在线人数显示：聊天头部显示当前在线人数',
        '优化登录流程：支持昵称缓存，下次进入自动填充'
      ],
      en: [
        'Added custom nickname: enter a nickname at login, changeable anytime, synced across all clients in real time',
        'Added custom group name: any member can rename the group, synced across all clients in real time',
        'Added user IP display: each message shows the sender\'s LAN IP address below their nickname',
        'Added online count: the chat header shows the current number of online users',
        'Improved login flow: nickname is cached and auto-filled on next visit'
      ]
    }
  },
  {
    version: '2.0.8.9',
    date: '2026-06-16',
    changes: {
      'zh-CN': [
        '新增问题反馈功能：在首页底部和常用功能侧边栏新增问题反馈入口，点击可直接跳转到 GitHub Issue 页面',
        '优化用户反馈渠道：方便用户提交问题和建议，帮助持续改进产品'
      ],
      en: [
        'Added feedback feature: new feedback entry at the bottom of home page and in the common features sidebar, click to jump directly to GitHub Issue page',
        'Optimized user feedback channel: convenient for users to submit issues and suggestions, helping to continuously improve the product'
      ]
    }
  },
  {
    version: '2.0.8.8',
    date: '2026-05-24',
    changes: {
      'zh-CN': [
        '新增端口占用自动重试：端口被占用时自动 +1，最多尝试 3 次',
        '新增 Pin 消息功能，支持将重要消息固定在顶部',
        '新增批量文件拖拽上传功能',
        '优化消息气泡展示效果',
        '修复部分已知问题'
      ],
      en: [
        'Added automatic port retry when the default port is in use (increment by 1, up to 3 attempts)',
        'Added Pin message feature to keep important messages at the top',
        'Added batch drag-and-drop file upload',
        'Optimized message bubble display',
        'Fixed known issues'
      ]
    }
  }
]
