import{a as F,r as l,j as e,B as j,c as m}from"./index-BloZLceD.js";import{C as V}from"./circle-check-Bj1mfdpv.js";import{L as H}from"./lightbulb-B-JfSnqF.js";import{R as K}from"./rotate-ccw-3VeC2UnW.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q=F("CircleX",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m15 9-6 6",key:"1uzhvr"}],["path",{d:"m9 9 6 6",key:"z0biqf"}]]),W={single:"单选",multiple:"多选",boolean:"判断"};function ee({question:t,index:c,total:p,onResult:a}){const M=l.useId(),[o,d]=l.useState([]),[s,u]=l.useState(!1),w=t.kind==="multiple"?"checkbox":"radio",r=o.length===t.correctIds.length&&o.every(i=>t.correctIds.includes(i)),U=i=>{if(!s){if(t.kind==="multiple"){d(n=>n.includes(i)?n.filter(B=>B!==i):[...n,i]);return}d([i])}},T=()=>{d([]),u(!1)},G=()=>{u(!0),a==null||a(r)},z=t.options.filter(i=>t.correctIds.includes(i.id)).map(i=>i.text).join("；");return e.jsxs("article",{className:m("quiz-card","ui-card",s&&(r?"is-correct":"is-wrong")),children:[e.jsxs("header",{className:"quiz-card-head",children:[e.jsxs("div",{className:"quiz-card-meta",children:[e.jsx(j,{tone:"bus",children:W[t.kind]}),t.difficulty?e.jsx("span",{children:t.difficulty}):null,typeof c=="number"&&typeof p=="number"?e.jsxs("span",{children:["第 ",c+1," / ",p," 题"]}):null]}),e.jsx("span",{className:"quiz-card-id",children:t.id})]}),e.jsxs("fieldset",{className:"quiz-fieldset",disabled:s,children:[e.jsx("legend",{children:t.prompt}),e.jsx("div",{className:"quiz-options",children:t.options.map(i=>{const n=o.includes(i.id);return e.jsxs("label",{className:m("quiz-option",n&&"is-checked"),children:[e.jsx("input",{type:w,name:M,value:i.id,checked:n,onChange:()=>U(i.id)}),e.jsx("span",{className:"quiz-option-mark","aria-hidden":"true"}),e.jsx("span",{children:i.text})]},i.id)})})]}),s?e.jsxs("div",{className:"quiz-feedback",role:"status","aria-live":"polite",children:[e.jsxs("div",{className:r?"quiz-result is-correct":"quiz-result is-wrong",children:[r?e.jsx(V,{size:18,"aria-hidden":"true"}):e.jsx(Q,{size:18,"aria-hidden":"true"}),e.jsx("strong",{children:r?"回答正确":"再想一想"})]}),r?null:e.jsxs("p",{className:"quiz-correct-answer",children:["正确答案：",z]}),e.jsxs("div",{className:"quiz-explanation",children:[e.jsx(H,{size:16,"aria-hidden":"true"}),e.jsx("p",{children:t.explanation})]}),e.jsxs("button",{type:"button",className:"button button-secondary ui-btn",onClick:T,children:[e.jsx(K,{size:15,"aria-hidden":"true"}),"重做本题"]})]}):e.jsxs("div",{className:"quiz-actions",children:[e.jsx("button",{type:"button",className:"button button-primary ui-btn",onClick:G,disabled:o.length===0,children:"提交答案"}),e.jsx("span",{children:"提交后显示解析；可以重做。"})]})]})}const _={slug:"foundations",oneLine:"Linux 内核负责管理和保护硬件资源；驱动是内核里把统一请求翻译成具体硬件操作的那层代码。",analogy:{title:"内核是公司总部，用户态是前台，驱动是翻译官",text:"你在前台填一张“我要读 32 字节”的申请单，不能直接冲进机房。前台把单子从办事窗口递进总部，总部按流程找到负责这台设备的翻译官；翻译官再和硬件沟通，最后把结果送回前台。",mapping:[{concept:"用户程序",everyday:"来办事的客户"},{concept:"用户态 / 内核态",everyday:"前台 / 总部内部"},{concept:"系统调用",everyday:"办事窗口"},{concept:"VFS",everyday:"总调度台"},{concept:"设备驱动",everyday:"翻译官"},{concept:"设备树",everyday:"设备说明书"},{concept:"硬件",everyday:"最终干活的工位"}]},why:["驱动代码运行在内核态，拥有很高权限，也意味着一次空指针或越界可能拖垮整机。","同一个“读文件”动作，可能落到磁盘、字符设备、网络文件系统；VFS 把它们统一成 read/write 等接口。","内核模块可以动态加载，但模块、驱动、设备节点、probe 是不同阶段，不能用“insmod 成功”代替整条链路。","理解用户态/内核态边界，才能明白为什么不能把用户指针直接交给硬件，为什么中断里不能睡眠。"],coreConcepts:[{term:"用户态与内核态",english:"User Mode / Kernel Mode",explanation:"CPU 的两种权限级别。用户态不能执行特权指令、不能直接访问内核内存；内核态可以访问硬件和全部地址空间。ARM64 常简化为 EL0/EL1，x86 常简化为 ring 3/ring 0。"},{term:"系统调用",english:"System Call",explanation:"用户程序进入内核的受控入口。read、write、ioctl、mmap 最终都会触发一次模式切换；内核先校验参数，再分派给 VFS 或具体子系统。"},{term:"虚拟文件系统",english:"VFS",explanation:"内核的文件操作抽象层。它不关心底层是字符设备还是磁盘，只根据 file_operations 找到对应回调。"},{term:"内核模块与内置驱动",english:"Loadable Module / Built-in",explanation:"模块编译成 .ko，可在运行时 insmod/rmmod；内置驱动编进 vmlinux，随内核启动。两者使用同一套内核 API，区别在部署方式与生命周期。"},{term:"驱动分类",english:"Driver Classes",explanation:"常见有字符设备、块设备、网络设备，以及按总线划分的 platform、I2C、SPI、USB 驱动。分类回答的是“设备以什么方式被访问”，不是“代码放在哪个目录”。"},{term:"执行上下文",english:"Execution Context",explanation:"进程上下文、软中断、硬中断的规则不同。最关键的一条：中断上下文不能睡眠，所以不能在里面调用可能阻塞的函数或拿互斥锁。"}],codeSamples:[{id:"user-read",title:"用户态：通过系统调用访问设备",language:"c",code:`#include <fcntl.h>
#include <unistd.h>
#include <stdio.h>
#include <errno.h>

int main(void)
{
    int fd = open("/dev/led_demo", O_RDONLY);
    if (fd < 0) {
        perror("open");
        return 1;
    }

    char buf[32];
    ssize_t n = read(fd, buf, sizeof(buf));
    if (n < 0) {
        perror("read");
        close(fd);
        return 1;
    }

    printf("read %zd bytes\\n", n);
    close(fd);
    return 0;
}`,caption:"这是用户态代码：open/read/close 是 libc 提供的系统调用封装。返回 -1 时看 errno。",apiNotes:[{name:"open",signature:"int open(const char *pathname, int flags);",args:["pathname：设备节点路径","flags：O_RDONLY/O_WRONLY/O_RDWR 等"],returns:"成功返回文件描述符；失败返回 -1 并设置 errno。",context:"用户态"},{name:"read",signature:"ssize_t read(int fd, void *buf, size_t count);",args:["fd：open 返回的描述符","buf：用户缓冲区","count：最多读取字节数"],returns:"成功返回实际字节数，0 常表示 EOF；失败返回 -1 并设置 errno。",context:"用户态",note:"用户态看到的是字节流；具体数据由驱动的 read 回调产生。"}]},{id:"kernel-read",title:"内核态：驱动里的 read 回调（简化示意）",language:"c",code:`#include <linux/fs.h>
#include <linux/uaccess.h>
#include <linux/minmax.h>

static ssize_t demo_read(struct file *filp, char __user *ubuf,
                         size_t len, loff_t *ppos)
{
    char kbuf[] = "hello from kernel\\n";
    size_t n = min(len, sizeof(kbuf) - 1);

    (void)filp;
    if (n == 0)
        return 0;

    if (copy_to_user(ubuf, kbuf, n))
        return -EFAULT;

    *ppos += n;
    return n;
}`,caption:"这是驱动内部代码。__user 标记提醒：ubuf 是用户地址，必须通过 copy_to_user 访问。",apiNotes:[{name:"copy_to_user",signature:"unsigned long copy_to_user(void __user *to, const void *from, unsigned long n);",args:["to：用户目标地址","from：内核源地址","n：要复制的字节数"],returns:"返回未能复制的字节数；0 表示全部成功，非 0 常转成 -EFAULT。",context:"进程上下文；不能用于中断上下文中的用户地址访问。",note:"不要直接解引用用户指针；也不要用 memcpy 代替。"},{name:"__user",signature:"char __user *ubuf",args:["这是地址空间标注，不是运行时类型"],returns:"无返回值；用于让编译器/静态检查识别用户指针。",context:"内核源码标注",note:"看到 __user 就应该想到 copy_to_user/copy_from_user。"}]}],versionNoteIds:["syscall-abi"],mistakes:[{symptom:"驱动一读用户缓冲区就 Oops，日志出现空指针或非法地址。",cause:"把用户态指针当成普通内核指针直接解引用，或者没有检查 copy_to_user 的返回值。",fix:"所有用户地址都用 copy_to_user/copy_from_user；检查返回值并返回 -EFAULT；不要在中断上下文访问用户地址。",dmesg:"示例：BUG: unable to handle kernel NULL pointer dereference at ...（不是固定日志，需看 RIP/Call Trace）"},{symptom:"insmod 报 Invalid module format。",cause:"模块编译时使用的内核版本/配置与目标机不一致，vermagic 不匹配。",fix:"用目标机 /lib/modules/$(uname -r)/build 重新编译；确认架构与内核配置一致。",dmesg:"insmod: ERROR: could not insert module hello.ko: Invalid module format"},{symptom:"用户态 read 返回 -1，errno 为 EFAULT 或 EINVAL。",cause:"驱动没有正确处理用户缓冲区、长度或偏移；也可能把用户态 API 与内核态 API 混用。",fix:"检查 copy_to_user 返回值、len 边界与 *ppos；先在用户态用 strace 确认调用参数。",dmesg:"用户态：read: Bad address；驱动侧通常没有固定 dmesg，需要加 pr_debug 定位。"}],quizzes:[{id:"foundations-q1",kind:"single",prompt:"用户态程序想读取一个字符设备，下面哪个路径最符合 Linux 的分层设计？",options:[{id:"a",text:"直接读写设备寄存器"},{id:"b",text:"通过 open/read 等系统调用，由 VFS 分派到驱动的 file_operations"},{id:"c",text:"在用户态直接调用驱动的 read 函数"},{id:"d",text:"先 insmod，再在用户态执行内核里的 copy_to_user"}],correctIds:["b"],explanation:"用户态只能通过系统调用进入内核；VFS 根据 file_operations 找到驱动回调。用户态不能直接调用内核函数，也不能直接访问设备寄存器。",lessonSlug:"foundations",difficulty:"基础"},{id:"foundations-q2",kind:"multiple",prompt:"下面哪些代码/回调通常运行在内核态？（多选）",options:[{id:"a",text:"系统调用的内核处理路径"},{id:"b",text:"驱动的 read 回调"},{id:"c",text:"硬中断处理函数"},{id:"d",text:"普通用户程序的 main 函数"}],correctIds:["a","b","c"],explanation:"系统调用进入内核后、驱动回调和中断处理都在内核态；用户程序 main 在用户态。注意：内核态不等于“可以随便睡眠”，还要看具体上下文。",lessonSlug:"foundations",difficulty:"基础"},{id:"foundations-q3",kind:"boolean",prompt:"insmod 返回成功，就说明设备节点已经创建、probe 已经执行、设备一定可用。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"加载、初始化、注册、probe、创建设备节点是不同阶段。insmod 成功只说明模块初始化函数没有返回错误；后续步骤仍可能失败。",lessonSlug:"foundations",difficulty:"基础"}],takeaways:["用户态和内核态之间有一道权限边界，系统调用是受控入口。","驱动是内核里的翻译官：VFS 给统一请求，驱动翻译成具体硬件操作。","看到用户指针就想到 copy_to_user/copy_from_user，看到中断上下文就想到“不能睡眠”。"],further:[{label:"下一课：内核模块",to:"/learn/kernel-modules"},{label:"实验：用户态/内核态切换",to:"/labs#user-kernel-switch"},{label:"概念地图",to:"/map"}]},g={slug:"kernel-modules",oneLine:"内核模块是可以在运行时插入内核的 .ko 代码包，通过 module_init/module_exit 获得生命周期入口。",analogy:{title:"模块是“外派团队”，不是普通可执行程序",text:"你把一个外派团队送进公司总部：先查工牌（vermagic/签名/许可证），再由领队报到（module_init）。团队可以调用总部提供的公共接口（导出符号），但不能自己另起一套规则；离场时要交接清楚（module_exit）。",mapping:[{concept:"insmod",everyday:"把团队送进总部"},{concept:"module_init",everyday:"到岗报到"},{concept:"module_exit",everyday:"离场交接"},{concept:"MODULE_LICENSE",everyday:"工牌上的授权类型"},{concept:"vermagic",everyday:"工牌版本必须匹配"},{concept:"modprobe",everyday:"HR 按依赖关系安排入职顺序"},{concept:"dmesg",everyday:"总部值班日志"}]},why:["大多数板级驱动以模块形式开发和调试：改一行、重编、卸载、再加载，比反复重启内核快得多。","模块能动态进出内核，所以必须讲清生命周期：谁分配、谁释放、失败怎么回滚。","模块不是独立进程。它共享内核地址空间，调用内核导出符号，出错会影响整机。","理解 vermagic、签名、taint 与依赖，能解释“为什么同一份 .ko 在这台机器上装不上”。"],coreConcepts:[{term:"模块入口与出口",english:"module_init / module_exit",explanation:"module_init 注册加载时调用的初始化函数，返回 0 表示成功；module_exit 注册卸载时调用的清理函数，返回 void。两者都只是宏，不是普通函数调用。"},{term:"模块许可证",english:"MODULE_LICENSE",explanation:"声明模块许可证。它会影响能否使用 EXPORT_SYMBOL_GPL 导出的符号，也会影响内核 taint 状态；它不是“法律建议”，也不能替代对具体许可证的阅读。"},{term:"模块参数",english:"module_param",explanation:"把模块内的变量暴露为加载参数或 sysfs 属性。参数类型、权限位与描述都要明确；权限为 0 时通常不创建 sysfs 文件。"},{term:"模块依赖",english:"modules.dep",explanation:"模块可能调用其他模块导出的符号。modprobe 会根据 modules.dep 先加载依赖；insmod 只加载你指定的那一个文件，不自动解决依赖。"},{term:"vermagic 与签名",english:"vermagic / module signature",explanation:"vermagic 记录模块编译时的内核版本与关键配置；签名策略由内核配置、Secure Boot 与发行版决定。两者都可能导致“编译成功但加载失败”。"},{term:"内核污染",english:"taint",explanation:"内核用 taint 标记“当前运行环境不再纯净”，例如加载树外或未签名模块。taint 不一定代表立刻出错，但会影响问题报告的可信度。"}],codeSamples:[{id:"hello-module",title:"最小可加载模块：hello.c",language:"c",code:`#include <linux/init.h>
#include <linux/module.h>
#include <linux/kernel.h>
#include <linux/printk.h>

static int count = 1;
module_param(count, int, 0644);
MODULE_PARM_DESC(count, "Number of demo messages");

static int __init hello_init(void)
{
    int i;

    for (i = 0; i < count; i++)
        pr_info("hello: loaded, count=%d\\n", count);

    return 0;
}

static void __exit hello_exit(void)
{
    pr_info("hello: unloaded\\n");
}

module_init(hello_init);
module_exit(hello_exit);

MODULE_LICENSE("GPL");
MODULE_AUTHOR("Driver Lab");
MODULE_DESCRIPTION("Minimal teaching module");`,caption:"学习示意：以 6.x 为基线。真实项目还应加入错误处理、日志等级与资源释放。",apiNotes:[{name:"module_init",signature:"module_init(init_function);",args:["init_function：int (*)(void) 类型的初始化函数"],returns:"宏本身无返回值；初始化函数返回 0 表示成功，返回负 errno 表示失败。",context:"insmod/modprobe 加载阶段的进程上下文",note:"初始化失败时，已申请的资源要按相反顺序释放；不要返回未定义的错误码。"},{name:"module_exit",signature:"module_exit(exit_function);",args:["exit_function：void (*)(void) 类型的清理函数"],returns:"无返回值；卸载失败不能靠它“返回错误”。",context:"rmmod/modprobe -r 卸载阶段",note:"如果设备仍被打开、资源仍被引用，卸载可能被阻止；清理函数应当幂等、顺序正确。"},{name:"MODULE_LICENSE",signature:'MODULE_LICENSE("GPL");',args:['许可证字符串，例如 "GPL"、"GPL v2"、"Dual BSD/GPL"'],returns:"无返回值；写入模块元数据。",context:"模块元数据",note:"使用 GPL-only 导出符号时通常需要兼容的许可证声明；具体义务请阅读许可证原文。"},{name:"module_param",signature:"module_param(name, type, perm);",args:["name：变量名","type：int、bool、charp 等","perm：sysfs 权限位，0 表示不暴露"],returns:"宏本身无返回值；在模块加载时建立参数入口。",context:"模块加载/参数解析",note:"参数值可能在加载时被用户指定；驱动必须校验范围，不能假设一定是安全值。"},{name:"pr_info",signature:"pr_info(fmt, ...);",args:["fmt：格式串","...：可变参数"],returns:"无返回值；写入内核日志（KERN_INFO 等级）。",context:"任何上下文都可调用，但高频日志会影响性能。",note:"生产驱动应使用 dev_info/dev_err 或 dynamic debug，并避免在热路径打印大量日志。"}]},{id:"module-makefile",title:"外部模块 Makefile（示意）",language:"bash",code:`obj-m += hello.o

KDIR ?= /lib/modules/$(shell uname -r)/build
PWD  := $(shell pwd)

all:
	$(MAKE) -C $(KDIR) M=$(PWD) modules

clean:
	$(MAKE) -C $(KDIR) M=$(PWD) clean`,caption:"Makefile 的缩进必须是 Tab。KDIR 指向目标内核的 build 目录，不能用宿主机的另一版内核代替。",apiNotes:[{name:"obj-m",signature:"obj-m += hello.o",args:["hello.o：由 hello.c 编译出的对象文件"],returns:"无返回值；告诉 kbuild 生成 hello.ko。",context:"kbuild 构建系统",note:"模块名与源文件名要对应；多个源文件时用 hello-objs 组合。"},{name:"M=$(PWD)",signature:"$(MAKE) -C $(KDIR) M=$(PWD) modules",args:["KDIR：目标内核构建目录","PWD：外部模块源码目录"],returns:"由 make 决定；失败时返回非 0 退出码。",context:"用户态构建",note:"编译用的内核头文件/配置必须与目标板运行的内核一致。"}]}],versionNoteIds:["module-signature"],mistakes:[{symptom:"insmod 报 Unknown symbol 或 unknown symbol in module。",cause:"模块调用了未加载模块导出的符号，或使用了当前内核没有导出的符号。",fix:"用 modprobe 让依赖先加载；用 modinfo、nm、/proc/kallsyms 检查符号；确认许可证与 EXPORT_SYMBOL_GPL 的匹配。",dmesg:"hello: Unknown symbol gpio_lib_set (err -2)（示例，符号名按实际项目替换）"},{symptom:"insmod 报 Invalid module format，但编译明明成功。",cause:"模块与目标内核的 vermagic、架构或关键配置不一致。",fix:"在目标机上用 /lib/modules/$(uname -r)/build 重编；确认 ARCH/CROSS_COMPILE 与目标板一致。",dmesg:"insmod: ERROR: could not insert module hello.ko: Invalid module format"},{symptom:"modprobe 找不到模块，或加载顺序不对。",cause:"模块没有安装到 /lib/modules/$(uname -r)，或 modules.dep 未更新。",fix:"执行 make modules_install 与 depmod -a；用 modprobe -n -v 查看将要加载的依赖。",dmesg:"modprobe: FATAL: Module hello not found in directory /lib/modules/..."}],quizzes:[{id:"modules-q1",kind:"single",prompt:"module_init 注册的初始化函数，返回什么表示加载成功？",options:[{id:"a",text:"返回 1"},{id:"b",text:"返回 0"},{id:"c",text:"返回 void"},{id:"d",text:"返回模块指针"}],correctIds:["b"],explanation:"module_init 的初始化函数类型是 int (*)(void)，返回 0 表示成功；失败应返回负的 errno。module_exit 的清理函数才是 void。",lessonSlug:"kernel-modules",difficulty:"基础"},{id:"modules-q2",kind:"multiple",prompt:'关于 MODULE_LICENSE("GPL")，哪些说法更准确？（多选）',options:[{id:"a",text:"它会影响能否使用 EXPORT_SYMBOL_GPL 导出的符号"},{id:"b",text:"它决定模块能否被 rmmod"},{id:"c",text:"它会把许可证信息写入模块元数据"},{id:"d",text:"它会自动解决模块依赖"}],correctIds:["a","c"],explanation:"许可证声明影响 GPL-only 符号的使用与内核 taint 状态，并写入元数据；它不决定能否卸载，也不负责依赖解析。具体许可证义务需阅读原文。",lessonSlug:"kernel-modules",difficulty:"基础"},{id:"modules-q3",kind:"boolean",prompt:"insmod 和 modprobe 一样，都会自动读取 modules.dep 并先加载依赖模块。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"modprobe 会根据 modules.dep 处理依赖；insmod 只加载指定文件，不自动解决依赖。所以“insmod 失败但 modprobe 成功”很常见。",lessonSlug:"kernel-modules",difficulty:"基础"}],takeaways:["模块是共享内核地址空间的代码包，不是独立进程；加载成功只是生命周期开始。","module_init 返回 0 才算初始化成功，失败要按相反顺序释放已申请资源。","insmod 只加载一个文件；modprobe 才根据 modules.dep 处理依赖。"],further:[{label:"上一课：内核与驱动基础",to:"/learn/foundations"},{label:"下一课：字符设备",to:"/learn/char-devices"},{label:"实验：模块依赖",to:"/labs#module-deps"},{label:"实验：从 .ko 到 /dev",to:"/labs#driver-load"}]},f={slug:"char-devices",oneLine:"字符设备是内核按字节流暴露给用户空间的设备抽象，用户通过 /dev 节点执行 open/read/write/release。",analogy:{title:"字符设备像一条按字节流动的传送带",text:"主设备号是“部门编号”，次设备号是“窗口编号”；/dev 节点是窗口门牌，file_operations 是窗口能办的事项清单。用户递进来一张 read 申请，VFS 按门牌找到窗口，窗口再按清单调用你的函数。",mapping:[{concept:"主设备号",everyday:"部门编号"},{concept:"次设备号",everyday:"窗口编号"},{concept:"设备节点 /dev",everyday:"窗口门牌"},{concept:"cdev",everyday:"窗口登记表"},{concept:"file_operations",everyday:"窗口事项清单"},{concept:"udev",everyday:"按通知挂门牌的后勤"},{concept:"copy_to_user",everyday:"把结果递回前台"}]},why:["LED、按键、串口、传感器等大量简单设备，都会先以一个字符设备接口出现。","字符设备是理解 VFS 分派、用户/内核数据拷贝与设备生命周期的最好入口。","主次设备号、cdev、class/device、udev 之间的关系，是面试与真实板级调试的高频问题。","注册顺序与清理顺序一旦写反，轻则残留节点，重则卸载后访问已释放内存。"],coreConcepts:[{term:"设备号",english:"dev_t / major / minor",explanation:"dev_t 同时包含主设备号和次设备号。主设备号通常对应一个驱动，次设备号区分同一驱动下的不同设备实例。用 MAJOR()、MINOR()、MKDEV() 拆装。"},{term:"字符设备结构",english:"cdev",explanation:"cdev 把设备号与 file_operations 关联起来。cdev_init 初始化，cdev_add 注册，cdev_del 注销。它不是设备节点，也不等于驱动本身。"},{term:"文件操作表",english:"file_operations",explanation:"驱动向 VFS 注册的回调集合。open/read/write/release 是最小集合；ioctl、poll、mmap 按需实现。回调签名由内核固定，不能随意改参数。"},{term:"设备类与设备",english:"class / device",explanation:"class_create 创建设备类，device_create 创建具体设备并发出 uevent。用户态 udev 收到通知后创建 /dev 节点、设置权限。"},{term:"用户指针",english:"__user",explanation:"驱动读回调收到的缓冲区地址属于用户地址空间，必须用 copy_to_user/copy_from_user 访问。直接解引用可能触发 Oops，也可能读到错误数据。"},{term:"打开计数与生命周期",english:"open count / release",explanation:"release 在文件对象的最后一个引用释放时调用，不保证等于每次 close 的瞬间。卸载前要确认没有用户仍持有设备，否则模块可能无法安全移除。"}],codeSamples:[{id:"char-driver",title:"最小字符设备：led_demo.c",language:"c",code:`#include <linux/cdev.h>
#include <linux/device.h>
#include <linux/fs.h>
#include <linux/init.h>
#include <linux/kernel.h>
#include <linux/minmax.h>
#include <linux/module.h>
#include <linux/string.h>
#include <linux/uaccess.h>

#define DEV_NAME "led_demo"
#define BUF_SIZE 64

static dev_t led_dev;
static struct cdev led_cdev;
static struct class *led_class;
static char led_buf[BUF_SIZE] = "hello from led_demo\\n";

static int led_open(struct inode *inode, struct file *file)
{
    (void)inode;
    (void)file;
    pr_info("led_demo: open\\n");
    return 0;
}

static int led_release(struct inode *inode, struct file *file)
{
    (void)inode;
    (void)file;
    pr_info("led_demo: release\\n");
    return 0;
}

static ssize_t led_read(struct file *file, char __user *ubuf,
                        size_t len, loff_t *ppos)
{
    (void)file;
    return simple_read_from_buffer(ubuf, len, ppos,
                                   led_buf, strlen(led_buf));
}

static ssize_t led_write(struct file *file, const char __user *ubuf,
                         size_t len, loff_t *ppos)
{
    size_t n = min(len, sizeof(led_buf) - 1);

    (void)file;
    (void)ppos;
    if (copy_from_user(led_buf, ubuf, n))
        return -EFAULT;

    led_buf[n] = '\\0';
    pr_info("led_demo: wrote %zu bytes\\n", n);
    return n;
}

static const struct file_operations led_fops = {
    .owner = THIS_MODULE,
    .open = led_open,
    .release = led_release,
    .read = led_read,
    .write = led_write,
};

static int __init led_init(void)
{
    struct device *dev;
    int ret;

    ret = alloc_chrdev_region(&led_dev, 0, 1, DEV_NAME);
    if (ret < 0)
        return ret;

    cdev_init(&led_cdev, &led_fops);
    ret = cdev_add(&led_cdev, led_dev, 1);
    if (ret < 0)
        goto err_cdev;

    led_class = class_create(DEV_NAME); /* Linux 6.4+ 的常见写法 */
    if (IS_ERR(led_class)) {
        ret = PTR_ERR(led_class);
        goto err_class;
    }

    dev = device_create(led_class, NULL, led_dev, NULL, DEV_NAME);
    if (IS_ERR(dev)) {
        ret = PTR_ERR(dev);
        goto err_device;
    }

    pr_info("led_demo: major=%d minor=%d\\n",
            MAJOR(led_dev), MINOR(led_dev));
    return 0;

err_device:
    class_destroy(led_class);
err_class:
    cdev_del(&led_cdev);
err_cdev:
    unregister_chrdev_region(led_dev, 1);
    return ret;
}

static void __exit led_exit(void)
{
    device_destroy(led_class, led_dev);
    class_destroy(led_class);
    cdev_del(&led_cdev);
    unregister_chrdev_region(led_dev, 1);
    pr_info("led_demo: unloaded\\n");
}

module_init(led_init);
module_exit(led_exit);

MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("Minimal character device teaching example");`,caption:"学习示意：以 Linux 6.x 为基线，class_create 使用单参数形式；旧内核需对照 class_create(THIS_MODULE, name)。",apiNotes:[{name:"alloc_chrdev_region",signature:"int alloc_chrdev_region(dev_t *dev, unsigned baseminor, unsigned count, const char *name);",args:["dev：输出设备号","baseminor：起始次设备号","count：申请数量","name：设备/驱动名"],returns:"成功返回 0；失败返回负 errno。",context:"模块初始化，进程上下文",note:"动态申请主设备号可以避免与已有设备冲突；失败路径不要继续注册 cdev。"},{name:"cdev_init / cdev_add",signature:`void cdev_init(struct cdev *cdev, const struct file_operations *fops);
int cdev_add(struct cdev *cdev, dev_t dev, unsigned count);`,args:["cdev：字符设备结构","fops：文件操作表","dev：设备号","count：设备数量"],returns:"cdev_init 无返回值；cdev_add 成功返回 0，失败返回负 errno。",context:"模块初始化",note:"cdev_add 之后设备才进入内核的字符设备表；注销时对应 cdev_del。"},{name:"class_create",signature:"struct class *class_create(const char *name);",args:["name：设备类名，会出现在 /sys/class 下"],returns:"成功返回 class 指针；失败返回 ERR_PTR，需要 IS_ERR/PTR_ERR 处理。",context:"模块初始化",note:"6.4+ 常见单参数写法；旧内核常见 class_create(THIS_MODULE, name)。以目标头文件为准。"},{name:"device_create",signature:"struct device *device_create(const struct class *class, struct device *parent, dev_t devt, void *drvdata, const char *fmt, ...);",args:["class：设备类","parent：父设备，可为 NULL","devt：设备号","drvdata：驱动私有数据","fmt...：设备名"],returns:"成功返回 device 指针；失败返回 ERR_PTR。",context:"模块初始化",note:"成功后会触发 uevent，udev 据此创建 /dev 节点；看到节点不代表 open/read 一定正确。"},{name:"file_operations",signature:"static const struct file_operations led_fops = { .owner = THIS_MODULE, .open = ..., .read = ..., .write = ..., .release = ... };",args:["owner：通常为 THIS_MODULE","其余字段：对应的回调函数"],returns:"结构体本身无返回值；回调按各自签名返回。",context:"VFS 分派",note:"open/read/write/release 的签名必须与内核头文件一致；不要自创参数。"},{name:"copy_from_user",signature:"unsigned long copy_from_user(void *to, const void __user *from, unsigned long n);",args:["to：内核目标地址","from：用户源地址","n：字节数"],returns:"返回未复制的字节数；0 表示全部成功。",context:"进程上下文",note:"write 回调里常见用法；失败返回 -EFAULT。不要用 memcpy 直接复制用户地址。"}]}],versionNoteIds:["class-create"],mistakes:[{symptom:"insmod 成功，但 /dev/led_demo 不存在。",cause:"device_create 失败、uevent 没有送达 udev，或设备类/设备名写错。",fix:"看 dmesg 与 /sys/class/led_demo/；确认 device_create 返回值；检查 udev 是否运行。也可以临时用 mknod 验证主次设备号。",dmesg:"示例：led_demo: major=240 minor=0；若没有这一行，回到注册步骤排查。"},{symptom:"编译报 class_create 参数数量不匹配。",cause:"代码按旧内核的两参数写法，目标内核已经是 6.4+ 的单参数形式（或反向）。",fix:"查看目标内核 include/linux/device/class.h；不要靠猜，按当前头文件改。",dmesg:"编译错误：too few arguments to function ‘class_create’（示例）"},{symptom:"rmmod 报 module is in use，或卸载后进程仍能操作旧节点。",cause:"仍有进程打开设备，或卸载顺序错误导致节点/结构残留。",fix:"用 lsof/fuser 找到持有者；先 device_destroy 再 class_destroy、cdev_del、unregister；确保 release 路径完整。",dmesg:"rmmod: ERROR: Module led_demo is in use"},{symptom:"read/write 返回 -1，errno 为 EFAULT，或内核直接 Oops。",cause:"用户指针被直接解引用，或 copy_*_user 返回值未检查。",fix:"用 copy_to_user/copy_from_user；检查长度与 *ppos；失败返回 -EFAULT。",dmesg:"用户态：read: Bad address；内核可能伴随 unable to handle kernel paging request。"}],quizzes:[{id:"char-q1",kind:"single",prompt:"主设备号和次设备号的分工，下面哪项最准确？",options:[{id:"a",text:"主设备号区分同一驱动下的不同设备，次设备号定位驱动"},{id:"b",text:"主设备号通常定位驱动，次设备号区分同一驱动下的不同实例"},{id:"c",text:"两者完全等价，可以随意互换"},{id:"d",text:"主设备号只用于块设备，次设备号只用于字符设备"}],correctIds:["b"],explanation:"主设备号通常对应驱动，次设备号区分实例；dev_t 同时包含两者，用 MAJOR/MINOR/MKDEV 拆装。",lessonSlug:"char-devices",difficulty:"基础"},{id:"char-q2",kind:"multiple",prompt:"要让 /dev 下出现一个可用的字符设备节点，通常涉及哪些步骤？（多选）",options:[{id:"a",text:"alloc_chrdev_region 申请设备号"},{id:"b",text:"cdev_init/cdev_add 注册字符设备"},{id:"c",text:"class_create/device_create 创建设备类与设备"},{id:"d",text:"在 read 回调里调用 printf"}],correctIds:["a","b","c"],explanation:"设备号、cdev、class/device 是节点出现的关键链路；printf 是用户态函数，不能在内核里用。",lessonSlug:"char-devices",difficulty:"基础"},{id:"char-q3",kind:"boolean",prompt:"release 回调在文件对象的最后一个引用被释放时调用，因此它不等同于“每次用户调用 close 的瞬间”。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["true"],explanation:"release 对应 file 对象的最后引用释放；dup、fork 等可能让多个描述符共享同一 file。驱动应把 release 当作清理点，而不是“每次 close 都一定立刻执行”。",lessonSlug:"char-devices",difficulty:"进阶"}],takeaways:["主设备号定位驱动，次设备号区分实例；cdev 把设备号与 file_operations 关联。","设备节点出现是 class/device/uevent/udev 链路的结果，不是 cdev_add 的同义词。","用户缓冲区必须用 copy_to_user/copy_from_user，失败返回 -EFAULT；清理顺序与注册顺序相反。"],further:[{label:"上一课：内核模块",to:"/learn/kernel-modules"},{label:"下一课：文件操作与 ioctl",to:"/learn/file-io-ioctl"},{label:"实验：字符设备生命周期",to:"/labs#char-device-lifecycle"},{label:"实验：一次 read() 的旅程",to:"/labs#read-journey"}]},v={slug:"file-io-ioctl",oneLine:"文件操作是用户态与驱动之间的协议；ioctl 是同一套协议里专门传递设备控制命令的扩展通道。",analogy:{title:"文件操作是窗口业务清单，ioctl 是特殊业务窗口",text:"open 是取号，read/write 是递材料和取结果，release 是离场；ioctl 则像“调设备参数”的特殊窗口：普通窗口只收发字节，特殊窗口要按约定格式递一张参数表。",mapping:[{concept:"file_operations",everyday:"窗口能办的事项清单"},{concept:"open / release",everyday:"取号 / 离场"},{concept:"read / write",everyday:"取结果 / 递材料"},{concept:"ioctl",everyday:"特殊业务窗口"},{concept:"命令号",everyday:"业务编号 + 参数表格式"},{concept:"copy_*_user",everyday:"把材料安全递进/递出"}]},why:["字符设备不只传字节，还要调亮度、设模式、读状态；ioctl 是最常见的控制接口。","ioctl 命令号不是随手写的数字，它要编码方向、类型、序号和参数大小，避免与其他驱动冲突。","用户参数必须通过 copy_from_user/copy_to_user 访问；arg 本身是用户地址，不能直接解引用。","32 位用户态跑在 64 位内核上时，参数布局可能不同，需要理解 compat_ioctl 的边界。"],coreConcepts:[{term:"文件操作回调",english:"file_operations",explanation:"open/read/write/release 是最小集合；ioctl、poll、mmap 按设备需要添加。回调签名由内核固定，不能自己改参数。"},{term:"偏移与 EOF",english:"loff_t *ppos",explanation:"read/write 的 ppos 表示文件偏移。字符设备可以选择忽略它（每次从头读写），也可以像普通文件一样推进；要明确你的语义。"},{term:"ioctl 命令号",english:"ioctl command encoding",explanation:"_IO/_IOR/_IOW/_IOWR 把方向、magic、序号和参数大小编码进一个整数。驱动和用户态应共享同一个头文件，避免手写魔法数。"},{term:"用户参数",english:"unsigned long arg",explanation:"ioctl 的 arg 通常是一个用户地址或小整数。若它指向结构体，必须用 copy_from_user/copy_to_user；不要直接把 arg 转成内核指针。"},{term:"返回值约定",english:"0 / -errno",explanation:"驱动 ioctl 成功返回 0，失败返回负 errno；用户态 ioctl 返回 -1 并设置 errno。未知命令通常返回 -ENOTTY。"},{term:"兼容层",english:"compat_ioctl",explanation:"64 位内核可能运行 32 位用户程序，结构体布局/指针宽度不同。需要兼容时实现 compat_ioctl，或使用内核提供的 compat_ptr_ioctl 等辅助方式。"}],codeSamples:[{id:"led-ioctl-header",title:"共享命令头文件：led_ioctl.h",language:"c",code:`#ifndef LED_IOCTL_H
#define LED_IOCTL_H

#ifdef __KERNEL__
#include <linux/ioctl.h>
#else
#include <sys/ioctl.h>
#endif

#define LED_IOC_MAGIC 'L'

struct led_config {
    unsigned char brightness;
    unsigned char reserved[3];
};

#define LED_SET_BRIGHTNESS _IOW(LED_IOC_MAGIC, 1, struct led_config)
#define LED_GET_BRIGHTNESS _IOR(LED_IOC_MAGIC, 2, struct led_config)

#endif`,caption:"用户态与驱动共享同一份命令定义；不要在两处各写一个数字。字段布局要固定，跨 32/64 位时尤其要小心。",apiNotes:[{name:"_IOW / _IOR",signature:"#define LED_SET_BRIGHTNESS _IOW(LED_IOC_MAGIC, 1, struct led_config)",args:["magic：8 位类型标识","nr：命令序号","type：参数结构体类型"],returns:"编译期生成一个 ioctl 命令号；不是运行时函数。",context:"用户态与内核态共享头文件",note:"_IOW 表示用户态向驱动写参数，_IOR 表示从驱动读参数；方向要写对。"}]},{id:"led-ioctl-driver",title:"驱动侧：unlocked_ioctl 与用户参数",language:"c",code:`#include <linux/fs.h>
#include <linux/ioctl.h>
#include <linux/uaccess.h>
#include "led_ioctl.h"

static unsigned char brightness = 0;

static long led_ioctl(struct file *file, unsigned int cmd,
                      unsigned long arg)
{
    struct led_config cfg;

    (void)file;

    if (_IOC_TYPE(cmd) != LED_IOC_MAGIC)
        return -ENOTTY;

    switch (cmd) {
    case LED_SET_BRIGHTNESS:
        if (copy_from_user(&cfg, (void __user *)arg, sizeof(cfg)))
            return -EFAULT;
        if (cfg.brightness > 100)
            return -EINVAL;
        brightness = cfg.brightness;
        return 0;

    case LED_GET_BRIGHTNESS:
        cfg.brightness = brightness;
        cfg.reserved[0] = 0;
        cfg.reserved[1] = 0;
        cfg.reserved[2] = 0;
        if (copy_to_user((void __user *)arg, &cfg, sizeof(cfg)))
            return -EFAULT;
        return 0;

    default:
        return -ENOTTY;
    }
}

static const struct file_operations led_fops = {
    .owner = THIS_MODULE,
    .unlocked_ioctl = led_ioctl,
};`,caption:"学习示意：先校验 magic，再 copy 参数，再做范围检查。未知命令返回 -ENOTTY。",apiNotes:[{name:"unlocked_ioctl",signature:"long (*unlocked_ioctl)(struct file *file, unsigned int cmd, unsigned long arg);",args:["file：打开的文件对象","cmd：ioctl 命令号","arg：用户地址或小整数"],returns:"成功返回 0；失败返回负 errno。用户态看到 -1 并设置 errno。",context:"进程上下文；unlocked 表示驱动自己负责并发保护",note:"不要直接解引用 arg；若 arg 指向结构体，用 copy_from_user/copy_to_user。"},{name:"copy_from_user",signature:"unsigned long copy_from_user(void *to, const void __user *from, unsigned long n);",args:["to：内核目标地址","from：用户源地址","n：字节数"],returns:"返回未复制的字节数；0 表示全部成功。",context:"进程上下文",note:"失败通常返回 -EFAULT；不要用 memcpy 复制用户地址。"},{name:"_IOC_TYPE",signature:"_IOC_TYPE(cmd)",args:["cmd：ioctl 命令号"],returns:"取出命令中的类型/magic 字段。",context:"内核/用户共享宏",note:"先校验 magic，可以快速过滤不属于本驱动的命令。"}]},{id:"led-ioctl-user",title:"用户态：调用 ioctl",language:"c",code:`#include <sys/ioctl.h>
#include <fcntl.h>
#include <unistd.h>
#include <stdio.h>
#include "led_ioctl.h"

int main(void)
{
    int fd = open("/dev/led_demo", O_RDWR);
    struct led_config cfg = { .brightness = 60 };

    if (fd < 0) {
        perror("open");
        return 1;
    }

    if (ioctl(fd, LED_SET_BRIGHTNESS, &cfg) == -1) {
        perror("ioctl set");
        close(fd);
        return 1;
    }

    cfg.brightness = 0;
    if (ioctl(fd, LED_GET_BRIGHTNESS, &cfg) == -1) {
        perror("ioctl get");
        close(fd);
        return 1;
    }

    printf("brightness=%u\\n", cfg.brightness);
    close(fd);
    return 0;
}`,caption:"用户态 ioctl 成功返回 0，失败返回 -1 并设置 errno；命令号来自共享头文件。",apiNotes:[{name:"ioctl",signature:"int ioctl(int fd, unsigned long request, ...);",args:["fd：设备描述符","request：命令号","第三个参数：通常是指向参数结构体的指针"],returns:"成功通常返回 0；失败返回 -1 并设置 errno。",context:"用户态",note:"不要把内核的 unlocked_ioctl 返回值直接当用户态返回值；两者错误约定不同。"}]}],versionNoteIds:["unlocked-ioctl","proc-ops"],mistakes:[{symptom:"用户态 ioctl 返回 -1，errno 为 ENOTTY。",cause:"命令号不匹配、magic 写错、驱动没有注册 unlocked_ioctl，或用户/内核头文件版本不一致。",fix:"用共享头文件生成命令；检查 _IOC_TYPE；用 strace -e ioctl 看实际命令号；确认 file_operations 注册。",dmesg:"通常没有 dmesg；用户态 strace 更直接：ioctl(3, ...) = -1 ENOTTY"},{symptom:"ioctl 返回 EFAULT，或内核出现非法地址访问。",cause:"把 arg 当内核指针直接解引用；用户态传入的地址不可读/不可写。",fix:"用 copy_from_user/copy_to_user；检查 arg 是否为 0；验证用户缓冲区长度与权限。",dmesg:"用户态：ioctl: Bad address；内核可能伴随 unable to handle kernel paging request。"},{symptom:"32 位程序在 64 位内核上 ioctl 行为异常。",cause:"结构体布局/指针宽度不同，未提供 compat_ioctl 或兼容转换。",fix:"使用固定宽度字段；实现 compat_ioctl；或使用内核提供的 compat 辅助函数。",dmesg:"通常无固定 dmesg；需要结合架构与 ABI 分析。"}],quizzes:[{id:"ioctl-q1",kind:"single",prompt:"设计一个新的 ioctl 命令时，下面哪种做法最稳妥？",options:[{id:"a",text:"在用户态和驱动里各写一个相同的魔法数字"},{id:"b",text:"用 _IOW/_IOR 等宏生成命令号，并让用户态与驱动共享同一个头文件"},{id:"c",text:"把任意整数直接当作命令号，不需要方向与大小"},{id:"d",text:"把用户指针直接保存到驱动全局变量，稍后再解引用"}],correctIds:["b"],explanation:"命令号要编码方向、magic、序号和参数大小；共享头文件可以避免两边不一致。用户指针必须通过 copy_*_user 访问。",lessonSlug:"file-io-ioctl",difficulty:"基础"},{id:"ioctl-q2",kind:"multiple",prompt:"一个健壮的 unlocked_ioctl 实现通常会做哪些事？（多选）",options:[{id:"a",text:"校验命令的 magic/类型"},{id:"b",text:"用 copy_from_user/copy_to_user 搬运参数"},{id:"c",text:"校验参数范围并返回合适的负 errno"},{id:"d",text:"直接解引用用户传入的指针以提高速度"}],correctIds:["a","b","c"],explanation:"校验命令、复制用户参数、检查范围并返回正确错误码是基本要求；直接解引用用户指针是不安全的。",lessonSlug:"file-io-ioctl",difficulty:"基础"},{id:"ioctl-q3",kind:"boolean",prompt:"unlocked_ioctl 里的 “unlocked” 表示驱动不需要再考虑并发保护。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"unlocked 指的是不再由大内核锁替驱动串行化；多个进程仍可能并发进入回调，驱动必须自己保护共享数据。",lessonSlug:"file-io-ioctl",difficulty:"进阶"}],takeaways:["ioctl 命令号要编码方向、类型、序号和参数大小，用户态与驱动共享同一份定义。","arg 是用户地址或小整数；结构体参数必须 copy_from_user/copy_to_user。","成功返回 0，失败返回负 errno；未知命令通常 -ENOTTY。"],further:[{label:"上一课：字符设备",to:"/learn/char-devices"},{label:"下一课：并发与同步",to:"/learn/concurrency"},{label:"实验：一次 read() 的旅程",to:"/labs#read-journey"}]},y={slug:"concurrency",oneLine:"并发是多个执行流同时访问共享数据；同步就是用规则保证结果可预测，而不是“碰运气”。",analogy:{title:"两个人改同一张表，必须约定谁先动笔",text:"自旋锁像“占着门不睡觉”：拿不到就原地等，适合几行代码的极短操作。互斥锁像“拿钥匙可以睡”：拿不到就先睡，适合可能耗时或需要等待的操作。信号量像停车位，完成量像“我干完了，通知你”。",mapping:[{concept:"竞态条件",everyday:"两个人同时改同一格"},{concept:"临界区",everyday:"必须独占的修改动作"},{concept:"自旋锁",everyday:"占着门不睡觉"},{concept:"互斥锁",everyday:"拿钥匙可以睡"},{concept:"信号量",everyday:"有限停车位"},{concept:"完成量",everyday:"干完活发通知"},{concept:"RCU",everyday:"读的人先走，旧版本晚点回收"}]},why:["多核、抢占和中断会让“看起来顺序执行”的代码真正并行；竞态不是理论问题。","锁选错不只是变慢：在原子上下文睡眠可能直接触发 BUG，在中断里用错锁可能死锁。","驱动对象有生命周期；锁、引用计数和释放顺序共同决定卸载时是否安全。","面试与实战都爱问“这里为什么不用 mutex”“为什么要 irqsave”，答案取决于上下文。"],coreConcepts:[{term:"竞态条件",english:"race condition",explanation:"多个执行流并发访问共享数据，结果依赖执行顺序。即使概率很低，也可能在压力、SMP 或中断下稳定复现。"},{term:"原子操作",english:"atomic operations",explanation:"对单个计数器的不可分割操作，例如 atomic_inc/atomic_dec。它只保证这一个操作原子，不自动保护一整段复杂逻辑。"},{term:"自旋锁",english:"spinlock",explanation:"忙等锁，持有期间不能睡眠。临界区必须极短；若数据也会被硬中断访问，通常用 spin_lock_irqsave 关闭本地中断。"},{term:"互斥锁",english:"mutex",explanation:"可睡眠的互斥锁，适合进程上下文和可能较长的临界区。不能在硬中断/软中断上下文使用；持锁期间避免调用可能睡眠的函数。"},{term:"信号量与完成量",english:"semaphore / completion",explanation:"信号量是计数型睡眠锁，历史上常用于生产者-消费者；完成量用于“一边等另一边完成”的一次性/阶段性同步。新代码优先选择更窄语义的原语。"},{term:"RCU",english:"Read-Copy-Update",explanation:"读多写少的同步机制：读者在 RCU 读侧临界区中访问旧版本，写者发布新版本并延迟回收旧对象。读侧通常不能睡眠，写者用 synchronize_rcu 等待宽限期。"}],codeSamples:[{id:"spinlock",title:"自旋锁：与硬中断共享数据",language:"c",code:`#include <linux/spinlock.h>

static DEFINE_SPINLOCK(led_lock);
static int led_value;

static void led_update_from_process(int value)
{
    unsigned long flags;

    spin_lock_irqsave(&led_lock, flags);
    led_value = value;
    spin_unlock_irqrestore(&led_lock, flags);
}`,caption:"学习示意：如果 led_value 也会被硬中断处理函数访问，必须使用 irqsave/irqrestore 变体，避免“中断里等锁、进程持锁等中断”的死锁。",apiNotes:[{name:"spin_lock_irqsave",signature:"void spin_lock_irqsave(spinlock_t *lock, unsigned long flags);",args:["lock：自旋锁","flags：保存本地中断状态"],returns:"无返回值；获取锁并关闭本地中断。",context:"进程上下文或中断上下文；临界区不能睡眠",note:"必须与 spin_unlock_irqrestore 配对，且在同一执行流中使用同一个 flags 变量。"},{name:"spin_unlock_irqrestore",signature:"void spin_unlock_irqrestore(spinlock_t *lock, unsigned long flags);",args:["lock：自旋锁","flags：之前保存的中断状态"],returns:"无返回值；释放锁并恢复中断状态。",context:"与加锁配对",note:"不要用 spin_unlock 替代；恢复错误的中断状态会破坏系统。"}]},{id:"mutex",title:"互斥锁：进程上下文、可以睡",language:"c",code:`#include <linux/mutex.h>

static DEFINE_MUTEX(led_mutex);
static int led_value;

static int led_set_value_slow(int value)
{
    int ret = 0;

    if (mutex_lock_interruptible(&led_mutex))
        return -ERESTARTSYS;

    /* 这里可以调用可能睡眠的函数，但不要长时间占锁 */
    led_value = value;

    mutex_unlock(&led_mutex);
    return ret;
}`,caption:"学习示意：mutex 不能在硬中断/软中断上下文使用；持锁期间避免睡眠或做长耗时操作，否则会拖住其他等待者。",apiNotes:[{name:"mutex_lock_interruptible",signature:"int mutex_lock_interruptible(struct mutex *lock);",args:["lock：互斥锁"],returns:"成功返回 0；被信号打断返回 -EINTR（调用方通常转 -ERESTARTSYS）。",context:"进程上下文，可以睡眠",note:"若不需要被信号打断，可用 mutex_lock；中断上下文禁止使用 mutex。"},{name:"mutex_unlock",signature:"void mutex_unlock(struct mutex *lock);",args:["lock：互斥锁"],returns:"无返回值。",context:"与 mutex_lock 配对",note:"锁必须由持有者释放；不要跨线程“借锁”。"}]},{id:"atomic",title:"原子计数：只保护单个操作",language:"c",code:`#include <linux/atomic.h>

static atomic_t open_count = ATOMIC_INIT(0);

static int led_open(struct inode *inode, struct file *file)
{
    (void)inode;
    (void)file;
    atomic_inc(&open_count);
    return 0;
}

static int led_release(struct inode *inode, struct file *file)
{
    (void)inode;
    (void)file;
    atomic_dec(&open_count);
    return 0;
}`,caption:"原子操作适合计数器，但如果你需要“读-判断-修改”一整段逻辑，仍然需要锁或更合适的原语。",apiNotes:[{name:"atomic_inc / atomic_dec",signature:`void atomic_inc(atomic_t *v);
void atomic_dec(atomic_t *v);`,args:["v：原子变量指针"],returns:"无返回值；操作不可分割。",context:"任何上下文",note:"它不保护多个变量之间的一致性，也不替代临界区。"}]}],versionNoteIds:["spinlock-variants"],mistakes:[{symptom:"日志出现 BUG: sleeping function called from invalid context。",cause:"在自旋锁临界区、硬中断或软中断上下文调用了可能睡眠的函数（msleep、mutex_lock、copy_to_user 等）。",fix:"把可能睡眠的工作移到进程上下文（workqueue/threaded IRQ）；重新检查持锁范围；不要在原子上下文调用阻塞 API。",dmesg:"BUG: sleeping function called from invalid context at ...（示例，需看调用栈）"},{symptom:"系统偶发死锁，或在中断频繁时卡住。",cause:"进程上下文只用 spin_lock，而同一把锁也被硬中断获取；中断在等锁，进程持锁等中断。",fix:"与硬中断共享数据时使用 spin_lock_irqsave/spin_unlock_irqrestore；统一锁顺序；用 lockdep 检查。",dmesg:"可能没有固定日志；开启 lockdep 后会出现可能的 circular locking 报告。"},{symptom:"多线程计数偶尔少 1，压力测试才复现。",cause:"用普通 int 做 ++/--，读-改-写不是原子操作；或保护范围没有覆盖完整逻辑。",fix:"单计数器使用 atomic_t；复合逻辑使用锁；用 KCSAN/lockdep 辅助定位。",dmesg:"通常无 dmesg；需要代码审查与并发测试。"}],quizzes:[{id:"concurrency-q1",kind:"single",prompt:"下面哪种场景更适合使用互斥锁而不是自旋锁？",options:[{id:"a",text:"硬中断处理函数里保护一个计数器"},{id:"b",text:"进程上下文里执行可能睡眠、耗时较长的临界区"},{id:"c",text:"临界区只有一条 atomic_inc"},{id:"d",text:"需要在软中断上下文里等待硬件"}],correctIds:["b"],explanation:"互斥锁可以睡眠，适合进程上下文；硬中断/软中断不能使用 mutex。极短计数可用原子操作，自旋锁适合不能睡眠的短临界区。",lessonSlug:"concurrency",difficulty:"基础"},{id:"concurrency-q2",kind:"multiple",prompt:"关于自旋锁，哪些说法正确？（多选）",options:[{id:"a",text:"持有自旋锁期间不能睡眠"},{id:"b",text:"与硬中断共享数据时可能需要 irqsave 变体"},{id:"c",text:"临界区越长越好，可以减少加锁次数"},{id:"d",text:"锁保护的是数据访问，不是某一行代码"}],correctIds:["a","b","d"],explanation:"自旋锁临界区应极短且不能睡眠；与硬中断共享数据时用 irqsave 关闭本地中断；锁保护的是共享数据的一致性。",lessonSlug:"concurrency",difficulty:"基础"},{id:"concurrency-q3",kind:"boolean",prompt:"用 atomic_t 保护一个计数器后，围绕这个计数器的“读取—判断—再修改”整段逻辑也自动原子了。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"atomic_t 只保证单个操作原子；复合逻辑仍可能被其他执行流插入，需要锁或其他同步原语。",lessonSlug:"concurrency",difficulty:"进阶"}],takeaways:["竞态来自并发执行流；锁保护的是共享数据，不是某一行代码。","不能睡眠的上下文用自旋锁且临界区极短；可能睡眠的进程上下文用互斥锁。","与硬中断共享数据时，优先考虑 irqsave 变体并统一锁顺序。"],further:[{label:"上一课：文件操作与 ioctl",to:"/learn/file-io-ioctl"},{label:"下一课：中断处理",to:"/learn/interrupts"},{label:"实验：自旋锁 vs 互斥锁",to:"/labs#spin-vs-mutex"}]},x={slug:"interrupts",oneLine:"中断让 CPU 暂停当前工作先处理硬件事件；驱动把最紧急的部分放在上半部，把耗时善后放到下半部。",analogy:{title:"火警响了：先灭火，再写事故报告",text:"上半部是消防员到场先做的“断电、喷水”——必须快，不能睡觉。下半部是事后清理、记录、通知——可以延后。workqueue 像专门的后勤人员，threaded IRQ 像给这个设备配一名专职内核线程，tasklet 像软中断队列里的快速杂活。",mapping:[{concept:"硬中断",everyday:"火警铃响"},{concept:"上半部",everyday:"先灭火"},{concept:"下半部",everyday:"事后处理"},{concept:"tasklet",everyday:"软中断队列里的快速杂活"},{concept:"workqueue",everyday:"后勤工人（进程上下文）"},{concept:"threaded IRQ",everyday:"专职善后小组"}]},why:["按键、传感器、DMA 完成都常用中断通知 CPU；不会中断处理，就无法写出真正响应硬件的驱动。","上半部在中断上下文运行，不能睡眠、不能长时间关中断；放错工作会让系统卡顿或直接 BUG。","共享中断、错误返回值和 dev_id 是实际调试中的高频坑。","下半部机制影响延迟、吞吐与代码复杂度，不是“随便选一个”。"],coreConcepts:[{term:"IRQ 与处理函数",english:"IRQ number / irq_handler_t",explanation:"request_irq 把一个中断号和回调绑定。回调返回 IRQ_HANDLED 表示处理了，IRQ_NONE 表示不是自己的中断（共享中断时尤其重要）。"},{term:"上半部",english:"top half / hardirq",explanation:"硬中断处理函数运行在中断上下文，必须短小快速。不能睡眠、不能调用可能阻塞的函数；尽量只做清中断、记录、调度下半部。"},{term:"tasklet",english:"tasklet",explanation:"基于软中断的延迟机制，运行在软中断上下文，仍然不能睡眠。适合很短、无阻塞的善后工作。"},{term:"workqueue",english:"workqueue",explanation:"把工作交给内核线程在进程上下文执行，可以睡眠。适合需要 I2C/SPI 传输、分配内存或较长处理的善后。"},{term:"线程化中断",english:"threaded IRQ",explanation:"request_threaded_irq 把主要处理放到内核线程，上半部可以只做最小确认。线程化处理可以睡眠，常用于需要总线访问的设备。"},{term:"共享中断",english:"shared IRQ",explanation:"多个设备共享同一 IRQ 线时，每个处理函数都要判断“是不是我的中断”，并返回 IRQ_NONE 让其他处理函数继续；dev_id 必须唯一且与 free_irq 一致。"}],codeSamples:[{id:"irq-workqueue",title:"上半部 + workqueue",language:"c",code:`#include <linux/interrupt.h>
#include <linux/workqueue.h>

static struct work_struct key_work;

static void key_work_fn(struct work_struct *work)
{
    (void)work;
    /* 进程上下文：可以睡眠，可做 I2C/SPI 访问 */
    pr_info("key: deferred work\\n");
}

static irqreturn_t key_irq(int irq, void *dev_id)
{
    (void)irq;
    (void)dev_id;

    schedule_work(&key_work);
    return IRQ_HANDLED;
}

static int key_probe(struct platform_device *pdev)
{
    int irq = platform_get_irq(pdev, 0);

    if (irq < 0)
        return irq;

    INIT_WORK(&key_work, key_work_fn);
    return request_irq(irq, key_irq,
                       IRQF_TRIGGER_FALLING | IRQF_SHARED,
                       "key", pdev);
}`,caption:"学习示意：上半部只调度工作，实际善后放到 workqueue。共享中断要传唯一 dev_id，并在 free_irq 时使用同一个值。",apiNotes:[{name:"request_irq",signature:"int request_irq(unsigned int irq, irq_handler_t handler, unsigned long flags, const char *name, void *dev);",args:["irq：中断号","handler：上半部回调","flags：触发方式/共享等","name：/proc/interrupts 中显示的名字","dev：传给回调的唯一标识"],returns:"成功返回 0；失败返回负 errno（如 -EBUSY、-EINVAL）。",context:"通常在 probe/进程上下文注册",note:"共享中断必须传非 NULL 且唯一的 dev_id；释放时 free_irq(irq, dev_id)。"},{name:"schedule_work",signature:"bool schedule_work(struct work_struct *work);",args:["work：已 INIT_WORK 的工作项"],returns:"如果工作项之前未排队并成功加入，返回 true；否则 false。",context:"可在中断上下文调用",note:"实际回调在进程上下文执行，可以睡眠；但不要重复初始化同一个工作项。"},{name:"IRQ_HANDLED / IRQ_NONE",signature:"return IRQ_HANDLED; / return IRQ_NONE;",args:["无参数；作为 irqreturn_t 返回值"],returns:"告知内核该中断是否由本处理函数处理。",context:"中断上下文",note:"共享中断中，不是自己的中断要返回 IRQ_NONE，否则会影响其他设备。"}]},{id:"threaded-irq",title:"线程化中断：上半部为空，善后在线程里",language:"c",code:`#include <linux/interrupt.h>

static irqreturn_t key_thread(int irq, void *dev_id)
{
    (void)irq;
    (void)dev_id;

    /* 内核线程上下文：可以睡眠，可做总线传输 */
    pr_info("key: threaded handler\\n");
    return IRQ_HANDLED;
}

static int key_probe_threaded(struct platform_device *pdev)
{
    int irq = platform_get_irq(pdev, 0);

    if (irq < 0)
        return irq;

    return request_threaded_irq(irq, NULL, key_thread,
                                IRQF_TRIGGER_FALLING | IRQF_ONESHOT,
                                "key-thread", pdev);
}`,caption:"学习示意：primary handler 为 NULL 时通常需要 IRQF_ONESHOT。线程化处理可以睡眠，但不能假设它一定实时。",apiNotes:[{name:"request_threaded_irq",signature:"int request_threaded_irq(unsigned int irq, irq_handler_t handler, irq_handler_t thread_fn, unsigned long flags, const char *name, void *dev);",args:["handler：可为 NULL 的硬中断部分","thread_fn：内核线程中的处理函数","其余同 request_irq"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文注册",note:"线程化处理降低上半部负担，但调度延迟受系统负载影响；实时性要求高时要单独评估。"},{name:"IRQF_ONESHOT",signature:"IRQF_ONESHOT",args:["中断标志位"],returns:"无返回值；作为 flags 的一部分。",context:"request_threaded_irq",note:"当 primary handler 为 NULL 时，常用它避免中断线在 threaded handler 完成前反复触发。"}]}],versionNoteIds:["irq-deferred"],mistakes:[{symptom:"日志出现 BUG: scheduling while atomic，或系统在中断里卡死。",cause:"在硬中断/软中断上下文调用了可能睡眠的函数（mutex、msleep、copy_to_user、I2C 传输等）。",fix:"把耗时/可能睡眠的工作移到 workqueue 或 threaded IRQ；上半部只做最小确认与调度。",dmesg:"BUG: scheduling while atomic: ...（示例，需看调用栈）"},{symptom:"日志出现 irq XX: nobody cared，或中断计数增长但驱动没收到。",cause:"共享中断处理函数没有正确判断/返回 IRQ_HANDLED，或中断没有清除，或触发方式配置错误。",fix:"检查 dev_id、返回值和硬件清中断；用 /proc/interrupts 观察计数；确认设备树 interrupts 与触发类型。",dmesg:'irq 42: nobody cared (try booting with the "irqpoll" option)（示例）'},{symptom:"request_irq 返回 -16（EBUSY）。",cause:"中断号已被其他驱动占用，或共享中断没有设置 IRQF_SHARED。",fix:"确认中断号与设备树；需要共享时设置 IRQF_SHARED 并提供唯一 dev_id；不要强行抢中断。",dmesg:"genirq: Flags mismatch irq 42. 00000080 (driverA) vs. 00000000 (driverB)（示例）"}],quizzes:[{id:"irq-q1",kind:"single",prompt:"为什么硬中断上半部不能调用 msleep？",options:[{id:"a",text:"因为 msleep 只能在用户态使用"},{id:"b",text:"因为上半部运行在中断上下文，睡眠会破坏内核调度假设"},{id:"c",text:"因为 msleep 会关闭所有中断"},{id:"d",text:"因为上半部没有权限访问硬件"}],correctIds:["b"],explanation:"硬中断上下文没有可睡眠的进程上下文；调用可能睡眠的函数会触发 BUG。耗时善后应放到 workqueue/threaded IRQ。",lessonSlug:"interrupts",difficulty:"基础"},{id:"irq-q2",kind:"multiple",prompt:"关于下半部机制，哪些说法正确？（多选）",options:[{id:"a",text:"tasklet 在软中断上下文运行，不能睡眠"},{id:"b",text:"workqueue 在进程上下文运行，可以睡眠"},{id:"c",text:"threaded IRQ 的处理函数在内核线程中运行"},{id:"d",text:"所有下半部都可以无条件睡眠"}],correctIds:["a","b","c"],explanation:"tasklet 不能睡眠；workqueue 和 threaded IRQ 在进程/线程上下文，可以睡眠，但仍要考虑实时性与负载。",lessonSlug:"interrupts",difficulty:"基础"},{id:"irq-q3",kind:"boolean",prompt:"共享中断的处理函数即使发现不是自己的设备触发，也应返回 IRQ_HANDLED。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"共享中断中，不是自己的中断应返回 IRQ_NONE，让内核继续调用其他处理函数；错误返回会影响中断处理。",lessonSlug:"interrupts",difficulty:"进阶"}],takeaways:["上半部只做最紧急、最短的事；不能睡眠是硬约束。","tasklet 在软中断上下文；workqueue/threaded IRQ 在进程/线程上下文，可以睡眠。","共享中断要正确判断并返回 IRQ_HANDLED/IRQ_NONE，dev_id 必须唯一。"],further:[{label:"上一课：并发与同步",to:"/learn/concurrency"},{label:"下一课：内核时间与延迟",to:"/learn/time-delay"},{label:"实验：中断上下半部",to:"/labs#irq-top-bottom"}]},b={slug:"time-delay",oneLine:"内核用 jiffies/HZ 计时，用定时器与延时函数安排“以后再做”或“先等一会儿”。",analogy:{title:"HZ 是钟表每秒跳几下，jiffies 是秒针走过的格数",text:"timer_list 像普通闹钟：到点提醒，但精度受节拍限制。hrtimer 像高精度秒表：用纳秒计时。msleep 是“睡一会儿，把 CPU 让给别人”；ndelay 是“原地数数，哪儿也不去”。",mapping:[{concept:"HZ",everyday:"钟表每秒跳几下"},{concept:"jiffies",everyday:"秒针走过的格数"},{concept:"timer_list",everyday:"普通闹钟"},{concept:"hrtimer",everyday:"高精度秒表"},{concept:"msleep / usleep_range",everyday:"睡一会儿，让出 CPU"},{concept:"ndelay / udelay",everyday:"原地数数，忙等"}]},why:["按键消抖、传感器轮询、超时、周期性工作都需要时间管理；延时不等于“随便 sleep 一下”。","定时器回调运行在软中断上下文，不能睡眠；在错误上下文用错延时函数会直接 BUG。","HZ 决定节拍精度，jiffies 回绕是实际代码必须处理的边界。","忙等会占住 CPU，睡眠会影响实时性；选择取决于上下文与精度要求。"],coreConcepts:[{term:"HZ 与 jiffies",english:"HZ / jiffies",explanation:"HZ 是内核每秒的时钟节拍数，jiffies 是自启动以来的节拍计数。HZ 越高，普通定时器精度通常越高，但开销也更大。"},{term:"回绕比较",english:"time_after / time_before",explanation:"jiffies 是无符号长整型，会回绕。不要直接写 `jiffies + timeout > jiffies`；使用 time_after/time_before 等宏处理回绕。"},{term:"timer_list",english:"timer_list",explanation:"传统内核定时器，基于 jiffies 节拍。回调运行在软中断上下文，不能睡眠；模块卸载前要用 del_timer_sync 确保回调结束。"},{term:"hrtimer",english:"high-resolution timer",explanation:"高精度定时器，使用 ktime_t 纳秒时间。适合需要更细粒度的场景；回调上下文与模式有关，默认不能假设可以睡眠。"},{term:"睡眠延时",english:"msleep / usleep_range",explanation:"让当前进程睡眠并让出 CPU，适合进程上下文。usleep_range 比 usleep 更推荐，能给调度器一定范围以减少唤醒抖动。"},{term:"忙等延时",english:"ndelay / udelay / mdelay",explanation:"原地循环等待，不睡眠，适合极短且不能睡眠的上下文。时间长会浪费 CPU，不能滥用。"}],codeSamples:[{id:"timer-list",title:"timer_list：到点执行回调",language:"c",code:`#include <linux/jiffies.h>
#include <linux/timer.h>

struct led_priv {
    struct timer_list timer;
    int ticks;
};

static void led_timer_fn(struct timer_list *t)
{
    struct led_priv *priv = from_timer(priv, t, timer);

    /* 软中断上下文：不能睡眠，不要做 I2C/SPI 传输 */
    priv->ticks++;
}

static int led_start_timer(struct led_priv *priv)
{
    timer_setup(&priv->timer, led_timer_fn, 0);
    return mod_timer(&priv->timer,
                     jiffies + msecs_to_jiffies(500));
}

static void led_stop_timer(struct led_priv *priv)
{
    del_timer_sync(&priv->timer);
}`,caption:"学习示意：timer 回调在软中断上下文，只能做短小、不睡眠的工作；卸载前必须 del_timer_sync。",apiNotes:[{name:"timer_setup",signature:"void timer_setup(struct timer_list *timer, void (*callback)(struct timer_list *), unsigned int flags);",args:["timer：定时器结构","callback：到期回调","flags：通常为 0"],returns:"无返回值。",context:"初始化阶段",note:"Linux 4.15+ 推荐写法；旧内核可能使用 init_timer/字段赋值。"},{name:"mod_timer",signature:"int mod_timer(struct timer_list *timer, unsigned long expires);",args:["timer：定时器","expires：目标 jiffies"],returns:"返回定时器此前是否处于 pending 状态（具体语义以头文件为准）。",context:"任何上下文，但不能在回调里对同一 timer 乱重入",note:"目标时间用 jiffies + msecs_to_jiffies(ms) 计算。"},{name:"del_timer_sync",signature:"int del_timer_sync(struct timer_list *timer);",args:["timer：要删除的定时器"],returns:"返回是否删除了 pending 定时器。",context:"进程上下文；可能睡眠",note:"卸载路径必须用它等待回调结束，避免 use-after-free。"}]},{id:"delay-functions",title:"延时函数：睡眠还是忙等",language:"c",code:`#include <linux/delay.h>

static void led_delay_demo(void)
{
    /* 进程上下文：让出 CPU，允许调度 */
    msleep(20);
    usleep_range(1000, 1500);

    /* 原子上下文/极短延时：忙等，不睡眠 */
    ndelay(200);
}`,caption:"学习示意：msleep/usleep_range 只能用于可睡眠上下文；ndelay/udelay 是忙等，时间不能长。",apiNotes:[{name:"msleep",signature:"void msleep(unsigned int msecs);",args:["msecs：毫秒数"],returns:"无返回值；不可被信号打断。",context:"进程上下文",note:"不能在中断上下文调用；不能保证精确到毫秒。"},{name:"usleep_range",signature:"void usleep_range(unsigned long min, unsigned long max);",args:["min/max：微秒范围"],returns:"无返回值。",context:"进程上下文",note:"比 usleep 更推荐，给调度器一定范围可减少无谓唤醒。"},{name:"ndelay",signature:"void ndelay(unsigned long nsecs);",args:["nsecs：纳秒数"],returns:"无返回值。",context:"任何上下文；忙等",note:"只适合极短延时；长延时请改用睡眠或定时器。"}]}],versionNoteIds:["timer-setup"],mistakes:[{symptom:"定时器回调里打印 BUG: sleeping function called from invalid context。",cause:"在 timer_list 回调（软中断上下文）中调用了 msleep、mutex_lock、I2C 传输等可能睡眠的函数。",fix:"回调只做短小工作；需要睡眠的善后交给 workqueue/threaded IRQ。",dmesg:"BUG: sleeping function called from invalid context at ...（示例）"},{symptom:"定时器偶尔提前/延后触发，或超时判断失效。",cause:"直接比较 jiffies 而没有处理回绕；或把 HZ 当成固定 1000。",fix:"用 time_after/time_before；用 msecs_to_jiffies 换算；不要硬编码 HZ。",dmesg:"通常无 dmesg；需要代码审查与时间边界测试。"},{symptom:"卸载模块后系统崩溃，日志指向已释放的 timer。",cause:"卸载前没有 del_timer_sync，回调在模块卸载后仍在运行。",fix:"在 remove/exit 路径先停止新工作，再 del_timer_sync，最后释放私有数据。",dmesg:"Unable to handle kernel paging request ...（示例，地址可能与已释放对象有关）"}],quizzes:[{id:"time-q1",kind:"single",prompt:"把 500 毫秒换算成 jiffies，下面哪种写法更稳妥？",options:[{id:"a",text:"jiffies + 500"},{id:"b",text:"jiffies + msecs_to_jiffies(500)"},{id:"c",text:"jiffies * 500"},{id:"d",text:"HZ / 500"}],correctIds:["b"],explanation:"HZ 不一定等于 1000；用 msecs_to_jiffies 换算，避免把节拍数写死。",lessonSlug:"time-delay",difficulty:"基础"},{id:"time-q2",kind:"multiple",prompt:"关于延时函数，哪些说法正确？（多选）",options:[{id:"a",text:"msleep 会让当前进程睡眠，不能在硬中断里调用"},{id:"b",text:"ndelay 是忙等，适合极短延时"},{id:"c",text:"usleep_range 只能在用户态使用"},{id:"d",text:"长时间忙等会浪费 CPU"}],correctIds:["a","b","d"],explanation:"msleep/usleep_range 是内核态睡眠延时，不能在原子上下文；ndelay 是忙等；长忙等浪费 CPU。",lessonSlug:"time-delay",difficulty:"基础"},{id:"time-q3",kind:"boolean",prompt:"timer_list 的回调运行在进程上下文，因此可以在里面调用 msleep。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"timer_list 回调运行在软中断上下文，不能睡眠；需要睡眠的善后应交给 workqueue 或 threaded IRQ。",lessonSlug:"time-delay",difficulty:"进阶"}],takeaways:["HZ 是每秒节拍数，jiffies 是节拍计数；换算用 msecs_to_jiffies，回绕比较用 time_after。","timer_list 回调在软中断上下文，不能睡眠；卸载前必须 del_timer_sync。","msleep/usleep_range 用于可睡眠上下文；ndelay/udelay 是忙等，只适合极短延时。"],further:[{label:"上一课：中断处理",to:"/learn/interrupts"},{label:"下一课：设备模型与 sysfs",to:"/learn/device-model-sysfs"},{label:"实验：中断上下半部",to:"/labs#irq-top-bottom"}]},h={slug:"device-model-sysfs",oneLine:"设备模型用 bus/device/driver 描述“谁和谁匹配”，sysfs 把这些内核对象映射成 /sys 下的目录与文本属性。",analogy:{title:"bus 是招聘市场，device 是岗位，driver 是候选人",text:"岗位挂在招聘市场（bus）上，候选人（driver）带着技能表来匹配；匹配成功后 probe 就是入职。sysfs 像公司公告栏：把设备、驱动、状态和可调参数挂出来，但公告栏只适合短文本，不适合搬大箱子。",mapping:[{concept:"bus",everyday:"招聘市场"},{concept:"device",everyday:"岗位"},{concept:"driver",everyday:"候选人"},{concept:"probe",everyday:"面试成功、到岗"},{concept:"kobject",everyday:"档案编号与引用计数"},{concept:"sysfs",everyday:"对外公告栏"},{concept:"uevent",everyday:"广播“有新设备/设备移除”"}]},why:["设备模型决定了 probe 何时被调用，也决定了 /sys 下为什么会出现某个目录。","sysfs 是最常见的调试与控制入口：看状态、调参数、触发测试，但接口设计必须小而安全。","kobject 的引用计数与 release 是设备生命周期的基础，写错会 use-after-free。","uevent 与 udev 串起了“设备出现”和“/dev 节点出现”，但两者不是同一步。"],coreConcepts:[{term:"总线、设备与驱动",english:"bus / device / driver",explanation:"bus 负责匹配；device 描述硬件实例；driver 提供操作函数。匹配成功后 bus 调用 driver 的 probe，失败则可能进入 deferred probe。"},{term:"内核对象",english:"kobject",explanation:"设备模型的基础对象，提供引用计数、sysfs 表示与 uevent。驱动通常通过 device/driver 间接使用，不直接裸操作 kobject。"},{term:"sysfs 属性",english:"attribute",explanation:"用 DEVICE_ATTR_RW 等宏定义 show/store 回调，再通过 device_create_file 挂到设备上。属性通常是短文本，读写应快速、可重入。"},{term:"show 回调",english:"show",explanation:"把内核状态格式化成文本写入 buf。缓冲区通常只有一页，推荐 sysfs_emit；返回写入长度，失败返回负 errno。"},{term:"store 回调",english:"store",explanation:"解析用户写入的文本并更新状态。成功返回 count（处理的字节数），失败返回负 errno；不要返回 0 表示成功。"},{term:"uevent 与 udev",english:"uevent / udev",explanation:"内核通过 uevent 通知用户态设备变化；udev 根据规则创建 /dev 节点、设置权限。sysfs 目录出现不等于 /dev 节点一定已创建。"}],codeSamples:[{id:"sysfs-attr",title:"一个 brightness 属性：show / store",language:"c",code:`#include <linux/device.h>
#include <linux/kstrtox.h>
#include <linux/platform_device.h>
#include <linux/sysfs.h>

static int brightness;

static ssize_t brightness_show(struct device *dev,
                               struct device_attribute *attr,
                               char *buf)
{
    (void)dev;
    (void)attr;
    return sysfs_emit(buf, "%d\\n", brightness);
}

static ssize_t brightness_store(struct device *dev,
                                struct device_attribute *attr,
                                const char *buf, size_t count)
{
    int value;

    (void)dev;
    (void)attr;

    if (kstrtoint(buf, 0, &value))
        return -EINVAL;
    if (value < 0 || value > 100)
        return -EINVAL;

    brightness = value;
    return count;
}

static DEVICE_ATTR_RW(brightness);

static int led_probe(struct platform_device *pdev)
{
    return device_create_file(&pdev->dev, &dev_attr_brightness);
}

static void led_remove_sysfs(struct platform_device *pdev)
{
    device_remove_file(&pdev->dev, &dev_attr_brightness);
}`,caption:"学习示意：show 用 sysfs_emit，store 用 kstrtoint 并做范围校验；成功返回 count，失败返回负 errno。这里只演示属性移除，不讨论 platform_driver.remove 的版本差异。",apiNotes:[{name:"DEVICE_ATTR_RW",signature:"static DEVICE_ATTR_RW(brightness);",args:["brightness：属性名，生成 dev_attr_brightness 与 show/store 入口"],returns:"宏展开为 struct device_attribute；无运行时返回值。",context:"编译期定义",note:"要求存在 brightness_show / brightness_store 两个函数；权限通常由宏决定为 0644。"},{name:"sysfs_emit",signature:"int sysfs_emit(char *buf, const char *fmt, ...);",args:["buf：sysfs 提供的缓冲区","fmt...：格式串与参数"],returns:"返回写入的字符数；失败返回负 errno。",context:"show 回调；Linux 5.10+ 推荐",note:"sysfs 缓冲区通常只有一页；不要用 sprintf 写无界内容。"},{name:"kstrtoint",signature:"int kstrtoint(const char *s, unsigned int base, int *res);",args:["s：输入字符串","base：进制，0 表示自动识别","res：解析结果"],returns:"成功返回 0；解析失败返回负 errno。",context:"store 回调",note:"解析后仍要做业务范围校验；不要把解析成功当成参数合法。"},{name:"device_create_file",signature:"int device_create_file(struct device *dev, const struct device_attribute *attr);",args:["dev：设备","attr：属性"],returns:"成功返回 0；失败返回负 errno。",context:"probe/初始化路径",note:"失败时 probe 要回滚；remove 中对应 device_remove_file。"}]}],versionNoteIds:["sysfs-emit"],mistakes:[{symptom:"/sys 下找不到属性文件。",cause:"属性没有 device_create_file；DEVICE_ATTR 名称与引用不一致；probe 失败提前返回。",fix:"检查 device_create_file 返回值；确认属性名；查看 /sys/devices/... 与 dmesg；注意平台设备与 class device 的路径不同。",dmesg:"示例：led_demo: failed to create sysfs attribute, ret=-17（名称/权限冲突时可能出现）"},{symptom:"echo 写入成功但值没变，或 write 返回 0。",cause:"store 成功时没有返回 count；解析后没有更新状态；范围校验直接失败但错误码不明确。",fix:"成功 return count；失败 return 负 errno；用 kstrtoint 并检查范围；用 cat 验证 show。",dmesg:"通常无 dmesg；用户态 echo/write 的返回值与 errno 更直接。"},{symptom:"卸载设备后访问属性导致崩溃。",cause:"remove 时先释放私有数据，再移除 sysfs 属性；或属性回调仍在并发执行。",fix:"先阻止新访问（注销/下线），再 device_remove_file，最后释放数据；必要时加锁与引用计数。",dmesg:"Unable to handle kernel paging request ...（示例，需看调用栈）"}],quizzes:[{id:"sysfs-q1",kind:"single",prompt:"sysfs 的 show 回调写缓冲区时，下面哪种做法更合适？",options:[{id:"a",text:"用 sprintf 写任意长度字符串"},{id:"b",text:"用 sysfs_emit 并返回写入长度"},{id:"c",text:"直接返回 0 表示成功"},{id:"d",text:"把二进制数据整块 memcpy 进去"}],correctIds:["b"],explanation:"sysfs 缓冲区通常只有一页，sysfs_emit 能安全格式化并返回长度；大块二进制不适合 sysfs。",lessonSlug:"device-model-sysfs",difficulty:"基础"},{id:"sysfs-q2",kind:"multiple",prompt:"一个安全的 sysfs store 回调通常会做哪些事？（多选）",options:[{id:"a",text:"解析用户写入的文本"},{id:"b",text:"校验业务范围"},{id:"c",text:"成功时返回 count，失败返回负 errno"},{id:"d",text:"把用户缓冲区指针保存到全局变量稍后使用"}],correctIds:["a","b","c"],explanation:"sysfs 的 buf 是内核缓冲区，但只保证本次调用有效；不能长期保存指针。成功返回 count，失败返回负 errno。",lessonSlug:"device-model-sysfs",difficulty:"基础"},{id:"sysfs-q3",kind:"boolean",prompt:"sysfs 适合传输几十 MB 的二进制数据。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"sysfs 面向小型文本属性，通常一页以内；大块数据应使用字符设备、mmap、网络或其他专用接口。",lessonSlug:"device-model-sysfs",difficulty:"基础"}],takeaways:["bus 负责匹配，device 描述硬件，driver 提供操作；匹配成功后 probe 才执行。","kobject 管理引用计数与 sysfs 表示；设备生命周期错误常导致 use-after-free。","sysfs 适合小型文本属性：show 用 sysfs_emit，store 用 kstrtoint，成功返回 count。"],further:[{label:"上一课：内核时间与延迟",to:"/learn/time-delay"},{label:"下一课：设备树",to:"/learn/device-tree"},{label:"实验：sysfs 属性读写",to:"/labs#sysfs-attribute"}]},I={slug:"device-tree",oneLine:"设备树是板级硬件的“说明书”：dts/dtsi 描述节点与属性，编译成 dtb 交给内核，compatible 把设备与驱动牵线。",analogy:{title:"设备树是设备说明书，compatible 是型号标签",text:"板子上有 I2C 控制器、传感器、GPIO、时钟和中断线，但内核不可能为每块板子写死一份代码。设备树把“这块板子上有什么、接在哪、用什么参数”写成树；驱动只看型号标签（compatible）和资源，决定自己能不能接手。",mapping:[{concept:"dts",everyday:"一份可读的说明书"},{concept:"dtsi",everyday:"可复用的公共章节"},{concept:"dtb",everyday:"编译后的说明书"},{concept:"node",everyday:"一个设备/总线节点"},{concept:"property",everyday:"节点的参数项"},{concept:"compatible",everyday:"型号标签"},{concept:"overlay",everyday:"给说明书打的补丁"}]},why:["ARM64 板卡大量依赖设备树描述引脚、时钟、电源、中断与总线；不会读 dts 就很难定位驱动为什么不 probe。","compatible 是驱动匹配的核心字符串；一个字符不一致，probe 就不会执行。","reg、interrupts、clocks、gpios 等属性决定驱动拿到的资源；写错会表现为“驱动加载了但设备不工作”。","overlay 让同一份基础 dts 适配不同扩展板，但也带来“补丁没生效”的新问题。"],coreConcepts:[{term:"dts / dtsi / dtb",english:"device tree source / include / blob",explanation:"dts 是板级源文件，dtsi 是可复用片段，dtb 是编译后的二进制。内核启动时读取 dtb，展开成设备树并创建设备。"},{term:"节点与属性",english:"node / property",explanation:"节点表示设备或总线，属性是键值对。节点名常带 unit address（如 sensor@48），属性值可以是字符串、整数数组、phandle 等。"},{term:"compatible",english:"compatible",explanation:"字符串列表，声明设备兼容哪些驱动。驱动侧用 of_match_table 提供同样的字符串；匹配成功后 bus 才会调用 probe。"},{term:"reg 与地址空间",english:"reg / #address-cells / #size-cells",explanation:"reg 描述寄存器地址/长度或总线地址。父节点的 #address-cells/#size-cells 决定 reg 的 cell 数量；写错会导致地址解析错误。"},{term:"中断与资源",english:"interrupts / clocks / gpios",explanation:"设备树把中断号、触发方式、时钟、GPIO、复位等资源交给驱动。具体 cell 数量取决于中断控制器与绑定文档。"},{term:"overlay",english:"device tree overlay",explanation:"在基础 dtb 上追加/修改节点的补丁，常用于扩展板。应用失败时，节点可能完全不存在，驱动自然不会 probe。"}],codeSamples:[{id:"dts-board",title:"板级 dts 片段：I2C 控制器与传感器",language:"dts",code:`/dts-v1/;
#include "acme-board.dtsi"

/ {
    model = "Acme Demo Board";
    compatible = "acme,demo-board";

    soc {
        i2c0: i2c@100000 {
            compatible = "acme,i2c";
            reg = <0x100000 0x1000>;
            #address-cells = <1>;
            #size-cells = <0>;
            status = "okay";

            sensor@48 {
                compatible = "acme,th02";
                reg = <0x48>;
                interrupt-parent = <&gpio1>;
                interrupts = <12 2>;
            };
        };
    };
};`,caption:"学习示意：地址、GPIO 与中断 cell 都是占位示例；真实值必须来自 SoC 手册与板级 dts。",apiNotes:[{name:"compatible",signature:'compatible = "acme,th02";',args:["厂商前缀,型号，通常用逗号分隔；也可列多个兼容项"],returns:"无返回值；作为设备树属性被内核解析。",context:"节点属性",note:"驱动 of_match_table 中的字符串必须与这里完全一致；大小写和连字符都算。"},{name:"reg",signature:"reg = <0x48>;",args:["地址/偏移；长度由父节点 #address-cells/#size-cells 决定"],returns:"无返回值；提供设备地址。",context:"I2C/SPI/MMIO 节点",note:"I2C 常用 7 位地址；SPI 常用片选号；MMIO 常是地址 + 长度两个 cell。"},{name:"status",signature:'status = "okay";',args:['"okay" 启用；"disabled" 禁用'],returns:"无返回值；内核据此决定是否创建设备。",context:"节点属性",note:"节点存在但 status 为 disabled 时，驱动通常不会 probe；先查这一项。"}]},{id:"dt-overlay",title:"overlay：给已有节点打补丁",language:"dts",code:`/dts-v1/;
/plugin/;

&i2c0 {
    status = "okay";

    sensor@48 {
        compatible = "acme,th02";
        reg = <0x48>;
    };
};`,caption:"学习示意：overlay 通过标签引用基础 dts 中的节点。若标签不存在或未加载 overlay，节点就不会出现。",apiNotes:[{name:"&label",signature:"&i2c0 { ... };",args:["label：基础 dts 中定义的节点标签"],returns:"无返回值；overlay 编译时解析引用。",context:"overlay 源文件",note:"标签拼写错误会导致 overlay 编译/应用失败；不同 bootloader 的加载方式不同。"}]}],versionNoteIds:["of-match-data"],mistakes:[{symptom:"驱动加载了，但 probe 完全不执行。",cause:"compatible 与 of_match_table 不一致；节点 status 为 disabled；overlay 未加载；驱动未注册。",fix:"对照设备树与驱动的字符串；检查 /proc/device-tree 或 /sys/firmware/devicetree；看 dmesg 是否有 deferred probe。",dmesg:"示例：acme-th02: probe deferred / no matching device（具体日志随驱动与内核不同）"},{symptom:"驱动 probe 了，但寄存器地址/中断号明显不对。",cause:"reg 的 cell 数量与父节点 #address-cells/#size-cells 不匹配；中断 cell 数量不符合控制器绑定。",fix:"查 SoC 手册与 binding 文档；对照父节点 cells；用 /sys/firmware/devicetree 检查解析结果。",dmesg:"可能出现 resource / irq 获取失败；没有固定日志。"},{symptom:"扩展板节点不存在，基础板功能正常。",cause:"overlay 没有加载、标签不存在、加载顺序错误，或 bootloader 没有把 overlay 合并进 dtb。",fix:"确认 bootloader/OS 的 overlay 配置；检查 /proc/device-tree 是否出现节点；先验证基础 dtb。",dmesg:"overlay 应用失败日志取决于 bootloader/内核；用户态可能完全看不到。"}],quizzes:[{id:"dt-q1",kind:"single",prompt:"compatible 在设备树与驱动匹配中起什么作用？",options:[{id:"a",text:"它直接指定寄存器地址"},{id:"b",text:"它提供设备型号/兼容性字符串，驱动用 of_match_table 匹配"},{id:"c",text:"它决定 GPIO 的电平"},{id:"d",text:"它只用于打印日志"}],correctIds:["b"],explanation:"compatible 是设备与驱动之间的字符串契约；地址由 reg 描述，电平由 GPIO 标志与硬件决定。",lessonSlug:"device-tree",difficulty:"基础"},{id:"dt-q2",kind:"multiple",prompt:"驱动没有 probe，可能有哪些原因？（多选）",options:[{id:"a",text:"compatible 字符串不一致"},{id:"b",text:'节点 status = "disabled"'},{id:"c",text:"overlay 没有加载"},{id:"d",text:"用户态没有执行 lsmod"}],correctIds:["a","b","c"],explanation:"匹配字符串、status、overlay/节点是否存在都会影响 probe；lsmod 只显示已加载模块，不是匹配条件。",lessonSlug:"device-tree",difficulty:"基础"},{id:"dt-q3",kind:"boolean",prompt:"设备树节点存在，就一定代表对应驱动已经 probe 成功。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"节点只是硬件描述；还需要 compatible 匹配、驱动注册、status 开启，probe 才可能执行。",lessonSlug:"device-tree",difficulty:"基础"}],takeaways:["dts/dtsi 是源文件，dtb 是编译结果；overlay 是给基础设备树打的补丁。","compatible 是设备与驱动的字符串契约；reg/中断/时钟/GPIO 描述资源。","节点存在不等于 probe 成功：还要匹配、status 开启、驱动注册。"],further:[{label:"上一课：设备模型与 sysfs",to:"/learn/device-model-sysfs"},{label:"下一课：平台驱动",to:"/learn/platform-driver"},{label:"实验：设备树 probe 匹配",to:"/labs#device-tree-probe"}]},k={slug:"platform-driver",oneLine:"platform_driver 是 SoC 片上外设的常用驱动入口：总线按 name 或 compatible 匹配后，调用 probe 初始化设备。",analogy:{title:"平台总线是招聘市场，device 是岗位，driver 是候选人",text:"platform_device 描述“这里有一个片上外设”，platform_driver 提供“我能操作这类外设”。招聘市场（platform bus）按名字或 compatible 把双方配对，配对成功后候选人入职（probe），离职时交接（remove）。",mapping:[{concept:"platform_bus",everyday:"招聘市场"},{concept:"platform_device",everyday:"岗位"},{concept:"platform_driver",everyday:"候选人"},{concept:"of_match_table",everyday:"技能证书"},{concept:"probe",everyday:"面试成功、入职"},{concept:"devm_*",everyday:"公司统一回收的工位资源"},{concept:"remove",everyday:"离职交接"}]},why:["SoC 内部的 GPIO 控制器、I2C 控制器、显示控制器、定时器等常以 platform 设备出现。","probe 是所有资源初始化的入口：寄存器映射、时钟、复位、中断、字符设备注册通常都在这里。","资源获取失败、延迟 probe、remove 顺序错误，是板级驱动最常见的三类问题。","devm_* 能减少错误路径，但不能替代对生命周期和并发访问的思考。"],coreConcepts:[{term:"platform_device",english:"platform_device",explanation:"描述一个平台设备的资源：寄存器区间、中断、DMA、时钟等。它可以来自设备树、ACPI 或板级代码。"},{term:"platform_driver",english:"platform_driver",explanation:"提供 probe/remove 与匹配表。注册后由 platform bus 负责匹配；匹配成功才调用 probe。"},{term:"匹配方式",english:"name / of_match_table / id_table",explanation:"传统 platform 设备可按 name 匹配；设备树设备通过 compatible 与 of_match_table 匹配。匹配失败或延迟时 probe 不执行。"},{term:"probe 的返回值",english:"probe return",explanation:"返回 0 表示成功；返回负 errno 表示失败。资源暂时未就绪时可返回 -EPROBE_DEFER，让内核稍后重试。"},{term:"devm 资源管理",english:"devm_*",explanation:"devm 前缀的分配/映射/注册会绑定到 device 生命周期，probe 失败或 remove 时自动释放。它仍要求正确顺序与错误处理。"},{term:"remove 与卸载",english:"remove",explanation:"remove 要停止新工作、注销对外接口、释放资源。不同 6.x 小版本的 remove 返回值存在演进，签名以目标头文件为准。"}],codeSamples:[{id:"platform-driver",title:"platform_driver 骨架",language:"c",code:`#include <linux/interrupt.h>
#include <linux/io.h>
#include <linux/module.h>
#include <linux/of.h>
#include <linux/platform_device.h>

static const struct of_device_id led_of_match[] = {
    { .compatible = "acme,gpio-led" },
    { }
};
MODULE_DEVICE_TABLE(of, led_of_match);

static int led_probe(struct platform_device *pdev)
{
    struct resource *res;
    void __iomem *base;
    int irq;

    res = platform_get_resource(pdev, IORESOURCE_MEM, 0);
    if (!res)
        return -ENODEV;

    base = devm_ioremap_resource(&pdev->dev, res);
    if (IS_ERR(base))
        return PTR_ERR(base);

    irq = platform_get_irq(pdev, 0);
    if (irq < 0)
        return irq;

    /* 初始化硬件、注册字符设备、申请中断…… */
    return 0;
}

/* remove 返回值随 6.x 小版本演进，签名以目标头文件为准 */
static void led_remove(struct platform_device *pdev)
{
    (void)pdev;
}

static struct platform_driver led_driver = {
    .probe = led_probe,
    .remove = led_remove,
    .driver = {
        .name = "acme-led",
        .of_match_table = led_of_match,
    },
};
module_platform_driver(led_driver);

MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("Platform driver teaching skeleton");`,caption:"学习示意：probe 中先取资源再初始化；remove 的返回值在 6.x 中发生过演进，迁移时不要照抄旧签名。",apiNotes:[{name:"platform_get_resource",signature:"struct resource *platform_get_resource(struct platform_device *dev, unsigned int type, unsigned int num);",args:["dev：平台设备","type：IORESOURCE_MEM/IRQ 等","num：同类资源索引"],returns:"成功返回 resource 指针；失败返回 NULL。",context:"probe/进程上下文",note:"返回 NULL 不是 ERR_PTR；不要对它用 IS_ERR。"},{name:"devm_ioremap_resource",signature:"void __iomem *devm_ioremap_resource(struct device *dev, const struct resource *res);",args:["dev：设备","res：IORESOURCE_MEM 资源"],returns:"成功返回映射地址；失败返回 ERR_PTR。",context:"probe/进程上下文",note:"使用 IS_ERR/PTR_ERR；映射随 device 生命周期自动释放，不要手动 iounmap 同一个地址。"},{name:"platform_get_irq",signature:"int platform_get_irq(struct platform_device *dev, unsigned int num);",args:["dev：平台设备","num：中断索引"],returns:"成功返回非负中断号；失败返回负 errno。",context:"probe/进程上下文",note:"0 是合法中断号，判断失败要用 irq < 0，不能写 if (!irq)。"},{name:"probe 返回值",signature:"int (*probe)(struct platform_device *pdev);",args:["pdev：匹配到的平台设备"],returns:"成功返回 0；失败返回负 errno；资源未就绪可返回 -EPROBE_DEFER。",context:"platform bus 匹配后调用",note:"失败路径要按相反顺序清理已经完成的初始化。"}]}],versionNoteIds:["platform-remove","of-match-data"],mistakes:[{symptom:"驱动已加载，probe 没有执行。",cause:"设备树 compatible 不匹配、platform_device 不存在、status disabled，或驱动注册失败。",fix:"检查 of_match_table 与 dts；看 /sys/bus/platform/devices 与 drivers；开启 dynamic debug 或加日志；确认 driver_register 成功。",dmesg:"示例：acme-led: probe deferred / no matching device（具体日志随内核与驱动不同）"},{symptom:"probe 返回 -EPROBE_DEFER，设备一直不出现。",cause:"依赖的时钟、稳压器、GPIO 控制器或总线尚未就绪。",fix:"确认依赖驱动已加载；检查设备树 phandle 与 provider；不要用无限延迟掩盖真实依赖错误。",dmesg:"platform acme-led: deferred probe pending（示例）"},{symptom:"remove 后系统崩溃，或资源被重复释放。",cause:"remove/错误路径重复释放 devm 资源；中断/定时器仍在运行；注销顺序错误。",fix:"先停新工作（注销接口、停中断、删定时器），再让 devm 自动回收；不要手动释放 devm 管理的资源。",dmesg:"可能无固定日志；需结合 KASAN、lockdep 与调用栈。"}],quizzes:[{id:"platform-q1",kind:"single",prompt:"platform 驱动与设备树设备匹配时，最关键的字符串是什么？",options:[{id:"a",text:"driver.name 与 device 的 reg 地址"},{id:"b",text:"of_match_table 中的 compatible 与节点 compatible"},{id:"c",text:"中断号与 GPIO 编号"},{id:"d",text:"模块的 vermagic"}],correctIds:["b"],explanation:"设备树设备通过 compatible 与 of_match_table 匹配；name 匹配主要用于非设备树/传统平台设备。",lessonSlug:"platform-driver",difficulty:"基础"},{id:"platform-q2",kind:"multiple",prompt:"probe 中常见的工作有哪些？（多选）",options:[{id:"a",text:"映射寄存器、获取中断"},{id:"b",text:"初始化硬件、注册字符设备"},{id:"c",text:"申请时钟/复位等资源"},{id:"d",text:"在用户态执行 open/read"}],correctIds:["a","b","c"],explanation:"probe 负责内核侧资源与设备初始化；open/read 是用户态通过设备节点触发的后续行为。",lessonSlug:"platform-driver",difficulty:"基础"},{id:"platform-q3",kind:"boolean",prompt:"probe 返回 -EPROBE_DEFER 表示驱动永久失败，不应该再重试。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"-EPROBE_DEFER 表示依赖暂时未就绪，内核会稍后重试；永久错误应返回其他负 errno。",lessonSlug:"platform-driver",difficulty:"进阶"}],takeaways:["platform bus 负责匹配；probe 只在匹配成功后执行。","probe 返回 0 成功，负 errno 失败；依赖未就绪用 -EPROBE_DEFER。","devm 资源随 device 生命周期回收，但注销顺序、停中断、并发访问仍要自己保证。"],further:[{label:"上一课：设备树",to:"/learn/device-tree"},{label:"下一课：GPIO 与 pinctrl",to:"/learn/gpio-pinctrl"},{label:"实验：platform 匹配",to:"/labs#platform-match"}]},E={slug:"gpio-pinctrl",oneLine:"GPIO 是“通用开关”，pinctrl 决定引脚到底做 GPIO 还是复用成 I2C/SPI；新驱动优先使用 gpiod 描述符 API。",analogy:{title:"GPIO 是通用插座，pinctrl 是配电箱的接线方式",text:"一个引脚可以当普通开关、I2C 时钟、SPI 片选，不能同时全占。pinctrl 决定“这个引脚这组配置下接到哪个功能”，GPIO 只负责读电平或输出高低。设备树负责说明插座怎么接。",mapping:[{concept:"GPIO",everyday:"通用插座"},{concept:"pinctrl",everyday:"配电箱接线方式"},{concept:"pinmux",everyday:"把引脚切到某个功能"},{concept:"gpiod",everyday:"带说明书的插座句柄"},{concept:"active low",everyday:"低电平才算“按下”"},{concept:"device tree",everyday:"接线图"}]},why:["LED、按键、复位、片选、电源使能都常用 GPIO；用错 API 或极性会表现为“代码跑了但硬件没反应”。","pinctrl 复用是板级驱动高频坑：引脚没切到正确功能，GPIO/I2C/SPI 都不会工作。","gpiod 描述符 API 带设备树绑定和极性语义，比旧整数 GPIO 更安全、更可移植。","GPIO 中断与 GPIO 输出要区分上下文；某些 GPIO 控制器操作可能睡眠。"],coreConcepts:[{term:"GPIO 描述符",english:"gpio_desc",explanation:"gpiod 用描述符表示一个 GPIO，而不是全局整数编号。描述符绑定 device 与设备树属性，能携带方向、极性和归属信息。"},{term:"获取与释放",english:"gpiod_get / gpiod_put",explanation:"devm_gpiod_get 获取并绑定 device 生命周期；非 devm 版本需要 gpiod_put。获取时通常指定初始方向，例如 GPIOD_OUT_LOW。"},{term:"方向与电平",english:"gpiod_direction_output / gpiod_set_value",explanation:"先确定输入/输出，再读写电平。gpiod_set_value 受 active-low 语义影响；某些慢速 GPIO 控制器需要用 cansleep 变体。"},{term:"极性",english:"GPIO_ACTIVE_LOW / GPIO_ACTIVE_HIGH",explanation:"active-low 表示物理低电平代表逻辑 1。设备树或 machine data 描述极性，驱动按逻辑值操作，不要自己再取反一次。"},{term:"pinctrl 复用",english:"pinmux / pinctrl state",explanation:"一个物理引脚可能复用为 GPIO、I2C、SPI、PWM 等。pinctrl 的 default/sleep 状态决定不同电源状态下引脚配置。"},{term:"GPIO 中断",english:"gpiod_to_irq",explanation:"把 GPIO 描述符转成中断号，再 request_irq/request_threaded_irq。触发方式通常来自设备树；不要在中断里做可能睡眠的 GPIO 总线访问。"}],codeSamples:[{id:"gpiod-led",title:"gpiod：获取 LED 并输出",language:"c",code:`#include <linux/gpio/consumer.h>
#include <linux/module.h>
#include <linux/platform_device.h>

static int led_probe(struct platform_device *pdev)
{
    struct gpio_desc *led;

    led = devm_gpiod_get(&pdev->dev, "led", GPIOD_OUT_LOW);
    if (IS_ERR(led))
        return PTR_ERR(led);

    /* active-low 时，逻辑 1 会驱动物理低电平 */
    gpiod_set_value(led, 1);
    return 0;
}

static void led_remove(struct platform_device *pdev)
{
    (void)pdev;
    /* devm 会在设备生命周期结束时释放 GPIO */
}`,caption:'学习示意：devm_gpiod_get 的 con_id "led" 对应设备树中的 led-gpios。remove 签名同样以目标内核头文件为准。',apiNotes:[{name:"devm_gpiod_get",signature:"struct gpio_desc *devm_gpiod_get(struct device *dev, const char *con_id, enum gpiod_flags flags);",args:["dev：设备",'con_id：属性前缀，例如 "led" 对应 led-gpios',"flags：GPIOD_IN/GPIOD_OUT_LOW 等"],returns:"成功返回 gpio_desc 指针；失败返回 ERR_PTR。",context:"probe/进程上下文",note:"用 IS_ERR/PTR_ERR；devm 版本随 device 生命周期释放，通常不需要 gpiod_put。"},{name:"gpiod_set_value",signature:"void gpiod_set_value(struct gpio_desc *desc, int value);",args:["desc：GPIO 描述符","value：逻辑值 0/1"],returns:"无返回值。",context:"任何上下文（但慢速控制器可能需 cansleep 变体）",note:"不要自己处理 active-low；描述符已经携带极性语义。"},{name:"gpiod_to_irq",signature:"int gpiod_to_irq(const struct gpio_desc *desc);",args:["desc：GPIO 描述符"],returns:"成功返回中断号；失败返回负 errno。",context:"probe/进程上下文",note:"得到中断号后仍需 request_irq/request_threaded_irq，并处理共享与触发方式。"}]},{id:"gpio-dts",title:"设备树：GPIO 与 pinctrl 绑定（简化）",language:"dts",code:`led {
    compatible = "acme,gpio-led";
    led-gpios = <&gpio1 12 GPIO_ACTIVE_LOW>;
    pinctrl-names = "default";
    pinctrl-0 = <&led_pins>;
};

&pinctrl {
    led_pins: led-pins {
        /* 具体 pins/function/bias 属性由 SoC pinctrl 绑定决定 */
        pins = "gpio1_12";
        function = "gpio";
    };
};`,caption:"学习示意：GPIO_ACTIVE_LOW 与 pinctrl 属性需要包含对应 dt-bindings 头文件；pins/function 名称因 SoC 而异。",apiNotes:[{name:"led-gpios",signature:"led-gpios = <&gpio1 12 GPIO_ACTIVE_LOW>;",args:["gpio1：GPIO 控制器 phandle","12：控制器内偏移","GPIO_ACTIVE_LOW：极性"],returns:"无返回值；由 gpiod 消费。",context:"设备树属性",note:'con_id "led" 对应属性前缀 led-gpios；名字不一致会获取失败。'},{name:"pinctrl-0",signature:'pinctrl-names = "default"; pinctrl-0 = <&led_pins>;',args:["led_pins：pinctrl 状态节点 phandle"],returns:"无返回值；设备 probe 时应用默认引脚状态。",context:"设备树属性",note:"pins/function 的取值必须查 SoC pinctrl 绑定，不能照抄别的芯片。"}]}],versionNoteIds:["gpiod"],mistakes:[{symptom:"devm_gpiod_get 返回 -ENOENT 或 GPIO 不受控。",cause:"设备树属性名与 con_id 不匹配；GPIO 控制器未就绪；pinctrl 没切到 GPIO 功能。",fix:"检查 led-gpios 与前缀；确认 gpio 控制器 phandle；查 pinctrl 状态与 SoC 手册。",dmesg:"示例：acme-led: failed to get gpio: -2（具体日志随驱动不同）"},{symptom:"LED 亮灭逻辑反了。",cause:"硬件是 active-low，但驱动又手动取反；或设备树漏了 GPIO_ACTIVE_LOW。",fix:"在设备树/描述符层描述极性，驱动只用逻辑值；不要双重取反。",dmesg:"通常无 dmesg；用万用表/逻辑分析仪确认物理电平。"},{symptom:"旧 gpio_request 代码在新内核编译失败或运行异常。",cause:"旧整数 GPIO API 在部分内核配置下不可用；或编号空间与设备树不一致。",fix:"迁移到 gpiod 描述符 API；用 devm_gpiod_get；重新核对设备树与极性。",dmesg:"编译错误/警告取决于内核配置；不要靠全局 gpio 编号硬编码。"}],quizzes:[{id:"gpio-q1",kind:"single",prompt:"使用 gpiod 时，active-low 极性通常应该在哪里描述？",options:[{id:"a",text:"在驱动里对每次输出手动取反"},{id:"b",text:"在设备树或 machine data 中描述，由 gpiod 处理"},{id:"c",text:"在中断处理函数里临时判断"},{id:"d",text:"只能通过全局 GPIO 编号推断"}],correctIds:["b"],explanation:"gpiod 描述符携带极性语义；设备树用 GPIO_ACTIVE_LOW 描述，驱动按逻辑值操作，避免双重取反。",lessonSlug:"gpio-pinctrl",difficulty:"基础"},{id:"gpio-q2",kind:"multiple",prompt:"GPIO 不工作时，应该检查哪些项？（多选）",options:[{id:"a",text:"设备树属性名与 con_id 是否匹配"},{id:"b",text:"pinctrl 是否把引脚切到 GPIO 功能"},{id:"c",text:"GPIO 控制器/时钟是否就绪"},{id:"d",text:"用户态是否安装了桌面环境"}],correctIds:["a","b","c"],explanation:"属性名、pinctrl 复用、控制器与时钟是常见原因；桌面环境与 GPIO 驱动无关。",lessonSlug:"gpio-pinctrl",difficulty:"基础"},{id:"gpio-q3",kind:"boolean",prompt:"gpiod_set_value 在所有 GPIO 控制器上都可以在原子上下文安全调用。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"某些 GPIO 控制器（如 I2C 扩展器）访问可能睡眠，需要 cansleep 变体；要结合具体控制器与上下文判断。",lessonSlug:"gpio-pinctrl",difficulty:"进阶"}],takeaways:["GPIO 是通用开关，pinctrl 决定引脚复用与电气配置；两者要一起看。","新驱动优先 gpiod 描述符 API，用 devm 管理生命周期，极性交给设备树。","GPIO 中断要经 gpiod_to_irq + request_irq；上下文与慢速控制器决定能否睡眠。"],further:[{label:"上一课：平台驱动",to:"/learn/platform-driver"},{label:"下一课：I2C 驱动",to:"/learn/i2c"},{label:"实验：设备树 probe 匹配",to:"/labs#device-tree-probe"}]},S={slug:"i2c",oneLine:"I2C 用两根线（SCL/SDA）在主从设备之间问答；驱动通过 i2c_client 访问从设备，通过 i2c_driver 注册自己。",analogy:{title:"I2C 像一条只有两根线的“点名问答”走廊",text:"主设备先发地址“点名”，从设备用 ACK 回应；然后双方按字节一问一答。设备树里的 reg 是门牌号（7 位地址），compatible 是型号标签。",mapping:[{concept:"SCL / SDA",everyday:"时钟线 / 数据线"},{concept:"7 位地址",everyday:"门牌号"},{concept:"ACK",everyday:"“我在”回应"},{concept:"START / STOP",everyday:"开始交谈 / 结束交谈"},{concept:"i2c_client",everyday:"已点名的从设备"},{concept:"i2c_driver",everyday:"会处理这类设备的专家"}]},why:["温湿度、EEPROM、PMIC、触摸控制器等大量外设使用 I2C；板级驱动工程师几乎绕不开它。","I2C 的失败往往表现为“地址有 ACK，但数据不对”或“完全没有 ACK”，需要分步骤排查。","设备树 reg 地址、总线编号、compatible 与驱动签名任何一项错了，probe 都不会按预期工作。","i2c_transfer 与 smbus API 的返回值/错误处理方式不同，不能混着猜。"],coreConcepts:[{term:"I2C 适配器与客户端",english:"i2c_adapter / i2c_client",explanation:"adapter 代表一颗 I2C 控制器；client 代表挂在这条总线上的一个从设备。驱动从 client 获取地址、设备和总线信息。"},{term:"I2C 驱动",english:"i2c_driver",explanation:"提供 probe/remove 与 id_table/of_match_table。注册后由 I2C 总线匹配 client；probe 签名在 6.x 不同小版本中有迁移，必须看目标头文件。"},{term:"传输 API",english:"i2c_transfer / smbus",explanation:"i2c_transfer 发送一组 i2c_msg，返回传输的消息数；smbus_read/write_byte_data 更适合简单寄存器访问，返回读到的字节或负 errno。"},{term:"地址与寄存器",english:"7-bit address / register",explanation:"client->addr 通常是 7 位地址，设备树 reg 写 0x48 这类值；寄存器地址是设备内部协议，不等于 I2C 从地址。"},{term:"ACK / NACK",english:"ACK / NACK",explanation:"ACK 表示从设备响应了地址或数据；NACK 可能表示地址不对、设备不在、总线异常。ACK 不代表寄存器值一定正确。"},{term:"重复起始条件",english:"repeated START",explanation:"读寄存器常先写寄存器地址，再在不释放总线的情况下 repeated START 读数据。i2c_transfer 用两条 msg 表达。"}],codeSamples:[{id:"i2c-driver",title:"I2C 驱动骨架",language:"c",code:`#include <linux/i2c.h>
#include <linux/module.h>
#include <linux/of.h>

static int th02_probe(struct i2c_client *client)
{
    int ret;

    /* 单参数 probe 是 6.x 常见迁移方向，具体签名以目标头文件为准 */
    ret = i2c_smbus_read_byte_data(client, 0x00);
    if (ret < 0)
        return ret;

    dev_info(&client->dev, "chip id = 0x%02x\\n", ret);
    return 0;
}

static const struct i2c_device_id th02_id[] = {
    { "th02", 0 },
    { }
};
MODULE_DEVICE_TABLE(i2c, th02_id);

static const struct of_device_id th02_of_match[] = {
    { .compatible = "acme,th02" },
    { }
};
MODULE_DEVICE_TABLE(of, th02_of_match);

static struct i2c_driver th02_driver = {
    .driver = {
        .name = "th02",
        .of_match_table = th02_of_match,
    },
    .probe = th02_probe,
    .id_table = th02_id,
};
module_i2c_driver(th02_driver);

MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("I2C sensor teaching skeleton");`,caption:"学习示意：i2c_driver.probe 的签名随 6.x 小版本迁移，旧代码可能是两参数 probe 或 probe_new；迁移时看 struct i2c_driver。",apiNotes:[{name:"i2c_smbus_read_byte_data",signature:"s32 i2c_smbus_read_byte_data(const struct i2c_client *client, u8 command);",args:["client：I2C 从设备","command：设备内部寄存器/命令字节"],returns:"成功返回读到的字节（0–255）；失败返回负 errno。",context:"进程上下文；函数可能睡眠",note:"不要在硬中断上下文调用；返回值类型是 s32，不能当无符号字节直接比较。"},{name:"i2c_transfer",signature:"int i2c_transfer(struct i2c_adapter *adap, struct i2c_msg *msgs, int num);",args:["adap：I2C 适配器","msgs：消息数组","num：消息数量"],returns:"成功返回实际传输的消息数（通常等于 num）；失败返回负 errno。",context:"进程上下文；可能睡眠",note:"读寄存器常用“写寄存器地址 + repeated START 读数据”两条 msg；要检查返回值是否等于 num。"},{name:"module_i2c_driver",signature:"module_i2c_driver(th02_driver);",args:["driver：i2c_driver 结构"],returns:"宏展开为 module_init/module_exit；无运行时返回值。",context:"模块注册",note:"注册失败会通过 init 返回值体现；不要假设模块加载就等于 probe 成功。"}]},{id:"i2c-dts",title:"设备树：I2C 从设备节点",language:"dts",code:`&i2c1 {
    status = "okay";

    sensor@48 {
        compatible = "acme,th02";
        reg = <0x48>;
    };
};`,caption:"学习示意：0x48 是 7 位从地址；总线标签 i2c1 与地址必须和板级原理图/SoC 手册一致。",apiNotes:[{name:"reg（I2C）",signature:"reg = <0x48>;",args:["从设备 7 位地址"],returns:"无返回值；I2C 核心据此创建 client。",context:"设备树属性",note:"有些设备手册给 8 位写地址（含 R/W 位），设备树通常写 7 位地址；不要直接照抄。"}]}],versionNoteIds:["i2c-probe","of-match-data"],mistakes:[{symptom:"i2cdetect 能看到地址，但驱动 probe 失败或读到 -ENXIO/-EIO。",cause:"寄存器地址/命令错误；设备需要初始化序列；总线速率/上拉不合适；驱动读的寄存器不存在。",fix:"用 i2cdetect/i2cget 分步验证；查数据手册的寄存器表与上电时序；先读 ID 寄存器。",dmesg:"示例：th02 1-0048: probe failed with error -5（具体日志随驱动不同）"},{symptom:"probe 完全不执行。",cause:"compatible 不匹配、reg 地址错误、status disabled、i2c 控制器未启用，或 probe 签名与当前内核不匹配。",fix:"检查设备树与 of_match_table；确认 i2c1 状态；看 /sys/bus/i2c/devices；核对目标内核的 i2c_driver 定义。",dmesg:"示例：i2c i2c-1: Failed to register i2c client ...（地址冲突/总线问题时可见）"},{symptom:"编译报 probe 参数数量不匹配。",cause:"代码按旧的两参数 probe 或 probe_new 写，目标内核已迁移到另一种签名。",fix:"查看目标内核 include/linux/i2c.h 中的 struct i2c_driver；按当前签名修改，不靠记忆。",dmesg:"编译错误：incompatible function pointer type for ‘probe’（示例）"}],quizzes:[{id:"i2c-q1",kind:"single",prompt:"设备树中 I2C 从设备的 reg = <0x48> 通常表示什么？",options:[{id:"a",text:"寄存器地址"},{id:"b",text:"7 位 I2C 从地址"},{id:"c",text:"中断号"},{id:"d",text:"GPIO 编号"}],correctIds:["b"],explanation:"I2C 节点的 reg 通常是从设备 7 位地址；寄存器地址是设备内部协议，和 client 地址不是一回事。",lessonSlug:"i2c",difficulty:"基础"},{id:"i2c-q2",kind:"multiple",prompt:"I2C 传输失败时，哪些排查方向合理？（多选）",options:[{id:"a",text:"用 i2cdetect 确认地址是否有 ACK"},{id:"b",text:"检查设备树 reg 与总线编号"},{id:"c",text:"确认寄存器/命令字节与数据手册一致"},{id:"d",text:"在硬中断上下文直接调用 i2c_transfer"}],correctIds:["a","b","c"],explanation:"I2C 传输可能睡眠，不能在硬中断上下文调用；地址、总线、寄存器都要分步核对。",lessonSlug:"i2c",difficulty:"基础"},{id:"i2c-q3",kind:"boolean",prompt:"I2C 地址收到 ACK，就说明后续读到的寄存器值一定正确。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"ACK 只表示从设备响应了地址/字节；寄存器地址、命令、时序和数据内容仍需验证。",lessonSlug:"i2c",difficulty:"进阶"}],takeaways:["i2c_adapter 是控制器，i2c_client 是从设备；设备树 reg 通常写 7 位地址。","smbus 简单寄存器访问返回字节或负 errno；i2c_transfer 返回消息数，要检查是否等于 num。","probe 签名随 6.x 小版本迁移；匹配、地址、总线、寄存器要分步排查。"],further:[{label:"上一课：GPIO 与 pinctrl",to:"/learn/gpio-pinctrl"},{label:"下一课：SPI 驱动",to:"/learn/spi"},{label:"实验：I2C 传输时序",to:"/labs#i2c-timing"}]},O={slug:"spi",oneLine:"SPI 由主设备发时钟、片选选中从设备，数据在 MOSI/MISO 上按位同时移位；驱动围绕 spi_device 与 spi_transfer 工作。",analogy:{title:"SPI 像主设备摇铃、从设备跟着节拍传纸条",text:"CS 是“点到你”，SCLK 是节拍，MOSI 是主设备发，MISO 是从设备回。CPOL 决定空闲时钟高低，CPHA 决定在第一个还是第二个边沿采样；两者组合成 mode 0–3。",mapping:[{concept:"SCLK",everyday:"节拍器"},{concept:"CS",everyday:"点名/选中"},{concept:"MOSI / MISO",everyday:"发纸条 / 回收纸条"},{concept:"CPOL",everyday:"空闲时钟高低"},{concept:"CPHA",everyday:"第一个还是第二个边沿采样"},{concept:"spi_device",everyday:"已接好的从设备工位"}]},why:["屏幕、Flash、传感器、ADC 常用 SPI；模式、片选、速率配错就会出现“有波形但数据全 0/全 FF”。","SPI 没有统一设备地址，靠片选选中设备；设备树 reg 常表示片选编号，不是 I2C 地址。","spi_transfer/spi_message 的返回值与缓冲生命周期需要正确理解，否则会读错数据。","SPI 传输可能睡眠，不能在硬中断上下文直接调用。"],coreConcepts:[{term:"SPI 控制器与设备",english:"spi_controller / spi_device",explanation:"控制器是主设备，spi_device 表示挂在某条 SPI 总线、某个片选上的从设备。驱动从 spi_device 获取 mode、速率、bits_per_word 等配置。"},{term:"SPI 驱动",english:"spi_driver",explanation:"提供 probe/remove 与 of_match_table。注册后由 SPI 总线匹配 spi_device；probe 中通常设置 mode/速率并初始化设备。"},{term:"传输结构",english:"spi_transfer / spi_message",explanation:"一个 spi_message 可以包含多个 spi_transfer；spi_sync 同步发送并等待完成。spi_write_then_read 是常用封装。"},{term:"CPOL / CPHA",english:"clock polarity / phase",explanation:"CPOL 决定空闲时钟电平，CPHA 决定采样边沿。两者组合成 mode 0–3；主从必须一致。"},{term:"片选与速率",english:"CS / max_speed_hz",explanation:"片选选中从设备；速率受从设备与走线限制。设备树常用 reg 表示片选号，spi-max-frequency 表示上限。"},{term:"全双工移位",english:"full-duplex shift",explanation:"SPI 发送和接收同时进行；即使只想读，也常需要发送 dummy 字节来产生时钟。"}],codeSamples:[{id:"spi-driver",title:"spi_driver 骨架",language:"c",code:`#include <linux/module.h>
#include <linux/of.h>
#include <linux/spi/spi.h>

static int panel_probe(struct spi_device *spi)
{
    u8 cmd[2] = { 0x2a, 0x00 };
    u8 rx[2] = { 0 };
    int ret;

    spi->mode = SPI_MODE_0;
    spi->max_speed_hz = 1000000;
    spi->bits_per_word = 8;

    ret = spi_setup(spi);
    if (ret)
        return ret;

    ret = spi_write_then_read(spi, cmd, sizeof(cmd), rx, sizeof(rx));
    if (ret)
        return ret;

    return 0;
}

static const struct of_device_id panel_of_match[] = {
    { .compatible = "acme,spi-panel" },
    { }
};
MODULE_DEVICE_TABLE(of, panel_of_match);

static struct spi_driver panel_driver = {
    .probe = panel_probe,
    .driver = {
        .name = "acme-panel",
        .of_match_table = panel_of_match,
    },
};
module_spi_driver(panel_driver);

MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("SPI teaching skeleton");`,caption:"学习示意：mode/速率/bits 要同时匹配从设备手册；spi_setup 失败要返回错误，不能继续传输。",apiNotes:[{name:"spi_setup",signature:"int spi_setup(struct spi_device *spi);",args:["spi：SPI 从设备"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文",note:"在 probe 中设置好 mode/max_speed_hz/bits_per_word 后调用；失败不要继续传输。"},{name:"spi_write_then_read",signature:"int spi_write_then_read(struct spi_device *spi, const void *txbuf, unsigned n_tx, void *rxbuf, unsigned n_rx);",args:["spi：从设备","txbuf/n_tx：发送缓冲与长度","rxbuf/n_rx：接收缓冲与长度"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文；可能睡眠",note:"常用于“先发命令再读数据”；不要在硬中断上下文调用。"},{name:"spi_transfer / spi_message",signature:"int spi_sync(struct spi_device *spi, struct spi_message *message);",args:["spi：从设备","message：包含一个或多个 spi_transfer"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文",note:"传输缓冲在完成前必须保持有效；复杂时序可用多个 transfer 组合。"}]},{id:"spi-dts",title:"设备树：SPI 从设备与模式",language:"dts",code:`&spi1 {
    status = "okay";

    display@0 {
        compatible = "acme,spi-panel";
        reg = <0>; /* 片选 0 */
        spi-max-frequency = <1000000>;
        /* 同时设置 CPOL/CPHA 表示 mode 3；mode 0 时两者都不写 */
        spi-cpol;
        spi-cpha;
    };
};`,caption:"学习示意：reg 是片选编号，不是 I2C 地址；spi-cpol/spi-cpha 同时存在对应 mode 3，具体以 SPI 绑定文档为准。",apiNotes:[{name:"reg（SPI）",signature:"reg = <0>;",args:["片选编号（chip select index）"],returns:"无返回值；SPI 核心据此选择 CS。",context:"设备树属性",note:"与 I2C 的 reg 含义不同；不要填从设备内部寄存器地址。"},{name:"spi-max-frequency",signature:"spi-max-frequency = <1000000>;",args:["最大时钟频率，单位 Hz"],returns:"无返回值；SPI 核心据此限制速率。",context:"设备树属性",note:"实际速率还受控制器分频与走线影响；先降速验证，再逐步提高。"},{name:"spi-cpol / spi-cpha",signature:"spi-cpol; spi-cpha;",args:["无参数；作为布尔属性存在即生效"],returns:"无返回值。",context:"设备树属性",note:"与 SPI_MODE_x 的对应关系要按绑定文档核对；主从模式必须一致。"}]}],versionNoteIds:["of-match-data"],mistakes:[{symptom:"SPI 有波形，但读回的数据全 0x00 或 0xFF。",cause:"mode/CPOL/CPHA 不匹配、片选不对、速率过高、MOSI/MISO 接反，或命令字节错误。",fix:"先用逻辑分析仪看 CS/SCLK/MOSI/MISO；把速率降到 100 kHz；核对数据手册的 mode 与命令；确认片选编号。",dmesg:"通常无 dmesg；逻辑分析仪与 /sys/kernel/debug/spi 更直接。"},{symptom:"probe 不执行或传输返回 -ENODEV。",cause:"compatible 不匹配、SPI 控制器未启用、片选/reg 配置错误。",fix:"检查设备树与 of_match_table；确认 spi1 status；看 /sys/bus/spi/devices 与 dmesg。",dmesg:"示例：spi spi1.0: probe failed with error -19（具体日志随驱动不同）"},{symptom:"在中断上下文调用 spi_sync 导致 BUG。",cause:"SPI 传输可能睡眠，不能在硬中断/原子上下文调用。",fix:"把传输移到 workqueue 或 threaded IRQ；中断里只做调度。",dmesg:"BUG: scheduling while atomic（示例）"}],quizzes:[{id:"spi-q1",kind:"single",prompt:"SPI 设备树中的 reg = <0> 通常表示什么？",options:[{id:"a",text:"从设备的 7 位 I2C 地址"},{id:"b",text:"片选编号（chip select）"},{id:"c",text:"中断号"},{id:"d",text:"GPIO 编号"}],correctIds:["b"],explanation:"SPI 用片选选中设备，reg 常表示片选索引；I2C 的 reg 才是从地址。",lessonSlug:"spi",difficulty:"基础"},{id:"spi-q2",kind:"multiple",prompt:"SPI 读回数据异常时，哪些排查方向合理？（多选）",options:[{id:"a",text:"核对 CPOL/CPHA 与 mode"},{id:"b",text:"降低 SPI 时钟频率"},{id:"c",text:"确认片选与命令字节"},{id:"d",text:"在硬中断上下文直接调用 spi_sync"}],correctIds:["a","b","c"],explanation:"模式、速率、片选/命令是常见原因；spi_sync 可能睡眠，不能在硬中断上下文调用。",lessonSlug:"spi",difficulty:"基础"},{id:"spi-q3",kind:"boolean",prompt:"SPI 是主从全双工总线，发送数据的同时也可以接收数据。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["true"],explanation:"SPI 通过 MOSI/MISO 同时移位，发送和接收在全双工下同时发生；只读时常用 dummy 字节产生时钟。",lessonSlug:"spi",difficulty:"基础"}],takeaways:["SPI 用片选选中设备，reg 通常是片选号；SCLK 由主设备产生。","CPOL/CPHA 组合成 mode 0–3，主从必须一致；速率先用低值验证。","spi_sync/spi_write_then_read 可能睡眠，不能在硬中断上下文调用。"],further:[{label:"上一课：I2C 驱动",to:"/learn/i2c"},{label:"下一课：USB 驱动简介",to:"/learn/usb"},{label:"实验：SPI 传输时序",to:"/labs#spi-timing"}]},P={slug:"usb",oneLine:"USB 是主机主导的枚举与传输体系；主机侧驱动匹配的是“接口”，数据通过端点与 URB 流动。",analogy:{title:"USB 主机是前台，设备是访客，接口是访客能办的功能",text:"访客进门先登记（枚举），说明自己有哪些功能（配置/接口/端点）；前台给每个功能分配窗口。一个 USB 设备可以有多个接口，每个接口由不同的 class driver 接管。",mapping:[{concept:"主机控制器",everyday:"前台/总调度"},{concept:"设备描述符",everyday:"访客登记表"},{concept:"配置 / 接口",everyday:"功能清单 / 办理窗口"},{concept:"端点",everyday:"数据通道"},{concept:"usb_driver",everyday:"负责某类窗口的专员"},{concept:"URB",everyday:"一张传输任务单"},{concept:"枚举",everyday:"登记并分配地址"}]},why:["USB 摄像头、串口、HID、存储、网卡都走同一套主机控制器与枚举流程，但驱动匹配层级不同。","USB 驱动绑定的是 interface，不是整个设备；一个设备可能由多个驱动分别接管不同接口。","URB 是异步传输的核心对象，提交、完成、取消与内存生命周期必须成对管理。","调试常从 lsusb、dmesg、usbmon 三条线同时入手，单看驱动日志容易迷路。"],coreConcepts:[{term:"主机控制器",english:"host controller",explanation:"主板上负责 USB 总线的控制器，如 xHCI。主机侧驱动通常由内核提供；设备侧代码是另一套体系。"},{term:"设备、配置、接口、端点",english:"device / configuration / interface / endpoint",explanation:"设备描述整体；配置是一组接口；接口代表一个功能；端点是最底层的数据通道。驱动通常绑定 interface。"},{term:"USB 驱动",english:"usb_driver",explanation:"提供 probe/disconnect 与 id_table。VID/PID 或 class 匹配成功后，内核把接口交给驱动。"},{term:"URB",english:"USB Request Block",explanation:"USB 传输任务对象。提交后异步完成，完成回调可能运行在不可睡眠的上下文；取消与回收要小心。"},{term:"控制传输",english:"control transfer",explanation:"用于枚举、读写描述符、发送类请求。usb_control_msg 是同步封装，可能睡眠，不能在硬中断上下文调用。"},{term:"设备类驱动",english:"class driver",explanation:"按功能而不是具体 VID/PID 匹配，例如 HID、CDC-ACM、UAS。class driver 让同一类设备共用驱动。"}],codeSamples:[{id:"usb-driver",title:"最小 usb_driver 骨架",language:"c",code:`#include <linux/module.h>
#include <linux/usb.h>

static int my_probe(struct usb_interface *intf,
                    const struct usb_device_id *id)
{
    struct usb_device *udev = interface_to_usbdev(intf);

    dev_info(&intf->dev, "matched %04x:%04x\\n",
             le16_to_cpu(udev->descriptor.idVendor),
             le16_to_cpu(udev->descriptor.idProduct));
    (void)id;
    return 0;
}

static void my_disconnect(struct usb_interface *intf)
{
    dev_info(&intf->dev, "disconnect\\n");
}

static const struct usb_device_id my_ids[] = {
    { USB_DEVICE(0x1234, 0x5678) }, /* 教学用虚构 VID:PID */
    { }
};
MODULE_DEVICE_TABLE(usb, my_ids);

static struct usb_driver my_driver = {
    .name = "myusb",
    .probe = my_probe,
    .disconnect = my_disconnect,
    .id_table = my_ids,
};
module_usb_driver(my_driver);

MODULE_LICENSE("GPL");
MODULE_DESCRIPTION("USB driver teaching skeleton");`,caption:"学习示意：VID/PID 是虚构值；真实驱动应使用设备实际 ID 或 class 匹配。probe 绑定的是 interface。",apiNotes:[{name:"usb_driver.probe",signature:"int (*probe)(struct usb_interface *intf, const struct usb_device_id *id);",args:["intf：匹配到的接口","id：命中的 id_table 项"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文",note:"一个 USB 设备可能有多个接口；不要假设 probe 一次就接管整个设备。"},{name:"usb_driver.disconnect",signature:"void (*disconnect)(struct usb_interface *intf);",args:["intf：被拔出的接口"],returns:"无返回值。",context:"进程上下文",note:"停止 URB、注销接口、释放资源；不要在 disconnect 里继续使用已断开的端点。"},{name:"USB_DEVICE",signature:"USB_DEVICE(vend, prod)",args:["vend：16 位 Vendor ID","prod：16 位 Product ID"],returns:"展开为 usb_device_id 初始化项。",context:"编译期匹配表",note:"ID 必须来自 lsusb/设备手册；class 驱动可用 USB_INTERFACE_INFO 等宏。"}]}],versionNoteIds:["usb-api"],mistakes:[{symptom:"lsusb 能看到设备，但驱动 probe 不执行。",cause:"VID/PID 不匹配、驱动只匹配 device 而未匹配 interface、class driver 已抢先绑定，或驱动未注册。",fix:"用 lsusb -v 看 interface/class；检查 id_table；看 /sys/bus/usb/drivers 与 dmesg；确认没有被其他驱动绑定。",dmesg:"示例：usb 1-1: new high-speed USB device number ...（枚举成功但驱动匹配仍需确认）"},{symptom:"提交 URB 后完成回调里崩溃或休眠。",cause:"完成回调上下文不能睡眠；URB 内存在完成前被释放；取消/回收顺序错误。",fix:"完成回调只做短小工作，耗时处理转 workqueue；确保 URB 缓冲生命周期覆盖传输；用 usb_kill_urb 等待取消。",dmesg:"BUG: scheduling while atomic / unable to handle kernel paging request（示例）"},{symptom:"USB 设备频繁断开重连，日志刷屏。",cause:"供电/线缆/端口问题，或驱动配置导致设备复位；也可能是枚举描述符异常。",fix:"换端口/线缆/供电；看 dmesg 与 usbmon；确认设备固件与描述符；不要先怀疑驱动逻辑。",dmesg:"usb 1-1: device descriptor read/64, error -71（示例，-EPROTO）"}],quizzes:[{id:"usb-q1",kind:"single",prompt:"USB 主机侧驱动通常绑定的是哪一层？",options:[{id:"a",text:"整个 USB 设备"},{id:"b",text:"USB 接口（interface）"},{id:"c",text:"主板芯片组"},{id:"d",text:"用户态 /dev 节点"}],correctIds:["b"],explanation:"usb_driver 的 probe 参数是 usb_interface；一个设备可能有多个接口，由不同驱动分别接管。",lessonSlug:"usb",difficulty:"基础"},{id:"usb-q2",kind:"multiple",prompt:"USB 调试时，哪些工具/信息源常用？（多选）",options:[{id:"a",text:"lsusb / lsusb -v"},{id:"b",text:"dmesg 枚举日志"},{id:"c",text:"usbmon 抓包"},{id:"d",text:"只查看用户态文件大小"}],correctIds:["a","b","c"],explanation:"lsusb 看描述符/接口，dmesg 看枚举与错误，usbmon 看传输；文件大小与 USB 枚举无关。",lessonSlug:"usb",difficulty:"基础"},{id:"usb-q3",kind:"boolean",prompt:"USB 驱动可以在 URB 完成回调里安全地调用 msleep。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"URB 完成回调可能运行在不可睡眠上下文；耗时/可能睡眠的工作应转到 workqueue 或 threaded 上下文。",lessonSlug:"usb",difficulty:"进阶"}],takeaways:["USB 是主机主导：枚举、描述符、接口/端点、class driver 要分清楚。","驱动通常绑定 interface；VID/PID 或 class 匹配成功才 probe。","URB 是异步传输核心，完成回调上下文与缓冲生命周期必须严格管理。"],further:[{label:"上一课：SPI 驱动",to:"/learn/spi"},{label:"下一课：DMA",to:"/learn/dma"},{label:"实验：I2C 时序",to:"/labs#i2c-timing"}]},C={slug:"dma",oneLine:"DMA 让外设与内存直接搬运数据，CPU 只负责准备缓冲、启动传输和处理完成通知。",analogy:{title:"DMA 是搬用工，CPU 只需要交代地址和数量",text:"CPU 不再一箱一箱自己搬，而是告诉搬用工“从设备搬到内存这个地址，长度多少”；搬完后用中断通知 CPU。代价是地址转换、cache 一致性和完成顺序都要由驱动负责。",mapping:[{concept:"DMA 引擎",everyday:"搬用工"},{concept:"CPU 虚拟地址",everyday:"你手里的地址条"},{concept:"DMA 地址",everyday:"搬用工能看懂的地址"},{concept:"一致性 DMA",everyday:"长期专用的搬运通道"},{concept:"流式 DMA",everyday:"临时租用的搬运通道"},{concept:"完成中断",everyday:"搬完打电话通知"}]},why:["高速采集、串口、网络、存储都依赖 DMA；不会 DMA 映射，吞吐上不去或数据直接错。","CPU 地址与设备 DMA 地址不是一回事；IOMMU、缓存与地址宽度会让“看起来对”的代码失败。","一致性与流式映射的生命周期不同；用错会导致 cache 不一致、泄漏或 use-after-free。","DMA 完成通常靠中断；上半部/下半部的分工在这里同样关键。"],coreConcepts:[{term:"DMA 地址",english:"dma_addr_t",explanation:"设备能访问的地址，不一定等于 CPU 的虚拟地址或物理地址。通过 DMA API 获取，不要自己把指针强转后塞给设备。"},{term:"一致性映射",english:"coherent DMA",explanation:"dma_alloc_coherent 分配一块 CPU 与设备都能一致访问的缓冲，适合长期存在、频繁双向访问的环形队列/描述符。"},{term:"流式映射",english:"streaming DMA",explanation:"dma_map_single/dma_map_sg 把已有缓冲临时映射给设备；传输前后要按方向做 sync/unmap，适合一次性或分片传输。"},{term:"方向",english:"DMA_TO_DEVICE / DMA_FROM_DEVICE",explanation:"方向影响 cache 维护与同步。写错方向可能导致 CPU 读到旧数据或设备读到未刷新的数据。"},{term:"scatter-gather",english:"scatter-gather DMA",explanation:"用描述符表把多个不连续缓冲串成一次 DMA，减少拷贝。网卡、存储控制器常用；需要正确映射每个片段。"},{term:"IOMMU",english:"I/O Memory Management Unit",explanation:"为设备提供地址转换与隔离。DMA API 会考虑 IOMMU；直接使用物理地址可能绕过转换而失败。"}],codeSamples:[{id:"dma-coherent",title:"一致性 DMA 缓冲",language:"c",code:`#include <linux/dma-mapping.h>
#include <linux/module.h>
#include <linux/platform_device.h>

struct dma_demo {
    struct device *dev;
    void *buf;
    dma_addr_t dma;
    size_t size;
};

static int dma_demo_probe(struct platform_device *pdev)
{
    struct dma_demo *priv = devm_kzalloc(&pdev->dev, sizeof(*priv), GFP_KERNEL);

    if (!priv)
        return -ENOMEM;

    priv->dev = &pdev->dev;
    priv->size = 4096;
    priv->buf = dma_alloc_coherent(priv->dev, priv->size,
                                   &priv->dma, GFP_KERNEL);
    if (!priv->buf)
        return -ENOMEM;

    platform_set_drvdata(pdev, priv);
    /* 把 priv->dma 编程到设备寄存器，启动 DMA */
    return 0;
}

static void dma_demo_remove(struct platform_device *pdev)
{
    struct dma_demo *priv = platform_get_drvdata(pdev);

    if (priv)
        dma_free_coherent(priv->dev, priv->size, priv->buf, priv->dma);
}`,caption:"学习示意：一致性缓冲适合长期存在的描述符/环形队列；释放时必须把 CPU 指针与 DMA 地址一起交回。remove 回调签名以平台驱动头文件为准。",apiNotes:[{name:"dma_alloc_coherent",signature:"void *dma_alloc_coherent(struct device *dev, size_t size, dma_addr_t *dma_handle, gfp_t flag);",args:["dev：设备","size：字节数","dma_handle：输出 DMA 地址","flag：GFP_KERNEL 等"],returns:"成功返回 CPU 可访问的指针，并写入 DMA 地址；失败返回 NULL。",context:"进程上下文；可能睡眠",note:"释放用 dma_free_coherent(dev, size, cpu_addr, dma_handle)，四个参数都要对应。"},{name:"dma_free_coherent",signature:"void dma_free_coherent(struct device *dev, size_t size, void *cpu_addr, dma_addr_t dma_handle);",args:["dev：设备","size：分配大小","cpu_addr：CPU 指针","dma_handle：DMA 地址"],returns:"无返回值。",context:"进程上下文",note:"不能在设备仍可能 DMA 写入时释放；先停止 DMA 并确认完成。"}]},{id:"dma-streaming",title:"流式 DMA：映射、同步、解除",language:"c",code:`#include <linux/dma-mapping.h>

static int dma_read_from_device(struct device *dev, void *buf, size_t len)
{
    dma_addr_t addr;

    addr = dma_map_single(dev, buf, len, DMA_FROM_DEVICE);
    if (dma_mapping_error(dev, addr))
        return -ENOMEM;

    /* 把 addr 与 len 编程到设备，启动 DMA，然后等待完成中断 */
    /* ... */

    dma_sync_single_for_cpu(dev, addr, len, DMA_FROM_DEVICE);
    dma_unmap_single(dev, addr, len, DMA_FROM_DEVICE);

    return 0;
}`,caption:"学习示意：流式映射要在 CPU 读取前 sync；unmap 之后不要继续把 DMA 地址交给设备。",apiNotes:[{name:"dma_map_single",signature:"dma_addr_t dma_map_single(struct device *dev, void *ptr, size_t size, enum dma_data_direction dir);",args:["dev：设备","ptr：CPU 缓冲地址","size：字节数","dir：DMA_TO_DEVICE/DMA_FROM_DEVICE 等"],returns:"成功返回 DMA 地址；失败返回错误值，需用 dma_mapping_error 判断。",context:"通常进程上下文",note:"方向必须与真实数据流一致；映射后 CPU 不应随意改缓冲，直到 sync/unmap。"},{name:"dma_mapping_error",signature:"int dma_mapping_error(struct device *dev, dma_addr_t dma_addr);",args:["dev：设备","dma_addr：map 返回的地址"],returns:"映射失败返回非 0；成功返回 0。",context:"map 之后立即检查",note:"不要直接判断地址是否为 NULL；不同架构的错误表示可能不同。"},{name:"dma_sync_single_for_cpu",signature:"void dma_sync_single_for_cpu(struct device *dev, dma_addr_t addr, size_t size, enum dma_data_direction dir);",args:["dev：设备","addr：DMA 地址","size：长度","dir：方向"],returns:"无返回值。",context:"DMA 完成后、CPU 读取前",note:"用于流式映射的 cache 同步；一致性映射通常不需要这一步。"}]}],versionNoteIds:["dma-api"],mistakes:[{symptom:"DMA 读回的数据偶尔是旧值或全 0。",cause:"方向写错、缺少 sync、缓冲被 CPU 提前改写，或设备实际没有完成就被读取。",fix:"确认 DMA_FROM_DEVICE/TO_DEVICE；完成中断后再 sync_for_cpu；用示波器/逻辑分析仪确认传输完成。",dmesg:"通常无固定日志；需要结合 DMA 完成中断计数与缓冲快照。"},{symptom:"系统偶发崩溃，地址与已释放缓冲有关。",cause:"设备仍在 DMA 写入时释放缓冲，或 unmap 后继续把地址交给设备。",fix:"先停止 DMA、等待完成/取消，再 unmap 与释放；使用完成量/中断确认闭环。",dmesg:"Unable to handle kernel paging request ...（示例）"},{symptom:"在小内存板子上正常，在大内存/IOMMU 平台失败。",cause:"直接使用物理地址或假设地址宽度；没有通过 DMA API 做 IOMMU 转换。",fix:"一律使用 dma_* API；检查 dma_mask/coherent mask；不要自己把 virt_to_phys 结果塞给设备。",dmesg:"可能无固定日志；设备可能写入错误地址或触发 IOMMU fault。"}],quizzes:[{id:"dma-q1",kind:"single",prompt:"dma_alloc_coherent 返回的指针和 dma_handle 分别是什么？",options:[{id:"a",text:"两者都是 CPU 虚拟地址"},{id:"b",text:"前者是 CPU 可访问指针，后者是设备可用的 DMA 地址"},{id:"c",text:"前者是物理地址，后者是用户地址"},{id:"d",text:"两者完全等价，可以随意互换"}],correctIds:["b"],explanation:"CPU 用返回指针访问缓冲，设备用 dma_handle 做 DMA；两者不能混用。",lessonSlug:"dma",difficulty:"基础"},{id:"dma-q2",kind:"multiple",prompt:"使用流式 DMA 时，哪些步骤是必要的？（多选）",options:[{id:"a",text:"用 dma_map_single 映射并检查 dma_mapping_error"},{id:"b",text:"按方向在 CPU 访问前做 sync"},{id:"c",text:"完成后 dma_unmap_single"},{id:"d",text:"把 CPU 虚拟地址直接写进设备寄存器"}],correctIds:["a","b","c"],explanation:"映射、错误检查、同步与解除映射是流式 DMA 的基本闭环；设备应使用 DMA 地址而不是 CPU 虚拟地址。",lessonSlug:"dma",difficulty:"基础"},{id:"dma-q3",kind:"boolean",prompt:"一致性 DMA 缓冲在 CPU 与设备之间自动保持一致，所以驱动完全不需要考虑并发访问和生命周期。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"一致性映射解决 cache 一致性，不解决并发访问、设备仍在写入时释放、描述符竞争等问题。",lessonSlug:"dma",difficulty:"进阶"}],takeaways:["CPU 虚拟地址不等于 DMA 地址；映射与释放必须成对。","一致性映射适合长期缓冲；流式映射适合临时传输，注意方向、sync 与 unmap。","DMA 完成通常靠中断；释放缓冲前必须确认设备不会再写。"],further:[{label:"上一课：USB 驱动简介",to:"/learn/usb"},{label:"下一课：阻塞与非阻塞 IO",to:"/learn/blocking-io"},{label:"实验：DMA 搬运",to:"/labs#dma-transfer"}]},A={slug:"blocking-io",oneLine:"阻塞 IO 在数据没准备好时让进程睡眠，非阻塞 IO 立即返回 -EAGAIN；等待队列与 poll 负责“睡下”和“叫醒”。",analogy:{title:"阻塞读是取号排队，poll 是同时盯多个窗口",text:"没有号时，阻塞读让进程去休息区睡下，等叫号；非阻塞读则问一句“现在能办吗”，不能办就立刻走。poll/select 像一个前台同时盯多个窗口，哪个窗口有结果就通知你。",mapping:[{concept:"等待队列",everyday:"取号排队名单"},{concept:"阻塞 read",everyday:"坐着等叫号"},{concept:"O_NONBLOCK",everyday:"问一句就走"},{concept:"wake_up",everyday:"前台叫号"},{concept:"poll",everyday:"同时盯多个窗口"},{concept:"POLLIN",everyday:"有数据可读"},{concept:"丢失唤醒",everyday:"叫号时人还没坐下"}]},why:["字符设备、串口、传感器没有数据时，不能忙等烧 CPU；等待队列是标准做法。","一个线程管理多个设备时，poll/select 比“每个 fd 一个线程”更轻量。","阻塞/非阻塞语义、唤醒条件和返回码，直接决定用户态程序会不会卡死。","丢失唤醒、惊群、持锁睡眠是并发 IO 中非常隐蔽的 bug。"],coreConcepts:[{term:"等待队列",english:"wait queue",explanation:"进程在条件不满足时加入等待队列并睡眠；条件满足时由中断/其他线程调用 wake_up 唤醒。"},{term:"等待条件",english:"wait condition",explanation:"wait_event_interruptible 会在条件为假时睡眠，并在唤醒后重新检查。条件必须是可安全读取的共享状态，通常需要锁保护。"},{term:"阻塞与非阻塞",english:"blocking / O_NONBLOCK",explanation:"阻塞模式让进程睡眠直到就绪；非阻塞模式立即返回 -EAGAIN。驱动必须同时支持两种语义，不能只实现一种。"},{term:"poll / select",english:"poll / select",explanation:"用户态等待多个 fd 的就绪事件；驱动 poll 回调注册等待队列并返回当前就绪掩码。"},{term:"唤醒丢失",english:"lost wakeup",explanation:"唤醒发生在进程真正睡下之前，导致它错过事件。正确做法是在循环中检查条件，并在锁保护下完成“检查—睡眠”的衔接。"},{term:"异步通知",english:"fasync / SIGIO",explanation:"设备就绪时向用户进程发送信号，而不是让进程阻塞等待。适合事件驱动模型，但信号语义与并发处理更复杂。"}],codeSamples:[{id:"waitqueue-read",title:"阻塞读与中断唤醒",language:"c",code:`#include <linux/fs.h>
#include <linux/wait.h>
#include <linux/uaccess.h>

static DECLARE_WAIT_QUEUE_HEAD(read_wq);
static int data_ready;
static char kbuf[] = "sensor data\\n";

static ssize_t demo_read(struct file *file, char __user *ubuf,
                         size_t len, loff_t *ppos)
{
    int ret;

    if (!data_ready) {
        if (file->f_flags & O_NONBLOCK)
            return -EAGAIN;

        ret = wait_event_interruptible(read_wq, data_ready);
        if (ret)
            return -ERESTARTSYS;
    }

    data_ready = 0;
    return simple_read_from_buffer(ubuf, len, ppos, kbuf, sizeof(kbuf) - 1);
}

/* 中断或生产者线程在数据就绪时调用 */
static void demo_data_arrived(void)
{
    data_ready = 1;
    wake_up_interruptible(&read_wq);
}`,caption:"学习示意：等待条件要在循环/宏内重新检查；真实驱动还要用锁保护 data_ready 与缓冲。",apiNotes:[{name:"wait_event_interruptible",signature:"int wait_event_interruptible(wait_queue_head_t wq, condition);",args:["wq：等待队列头","condition：就绪条件表达式"],returns:"条件满足返回 0；被信号打断返回 -ERESTARTSYS。",context:"进程上下文；会睡眠",note:"不能在原子上下文调用；条件应在唤醒后重新求值。"},{name:"wake_up_interruptible",signature:"void wake_up_interruptible(wait_queue_head_t *wq);",args:["wq：等待队列头"],returns:"无返回值。",context:"中断/进程上下文均可",note:"唤醒后进程会重新检查条件；不要在未改变条件时虚假唤醒。"}]},{id:"poll",title:"poll 回调：注册等待并报告就绪",language:"c",code:`#include <linux/poll.h>

static __poll_t demo_poll(struct file *file, poll_table *wait)
{
    __poll_t mask = 0;

    poll_wait(file, &read_wq, wait);

    if (data_ready)
        mask |= EPOLLIN | EPOLLRDNORM;

    return mask;
}`,caption:"学习示意：poll 回调先注册等待队列，再返回当前就绪掩码；不要在这里睡眠。",apiNotes:[{name:"poll_wait",signature:"void poll_wait(struct file *filp, wait_queue_head_t *wait_address, poll_table *p);",args:["filp：文件对象","wait_address：等待队列头","p：内核传入的 poll_table"],returns:"无返回值。",context:"poll 回调，不能睡眠",note:"忘记 poll_wait 会导致事件变化时用户态永远不被唤醒。"},{name:"__poll_t / EPOLLIN",signature:"__poll_t mask = EPOLLIN | EPOLLRDNORM;",args:["EPOLLIN：可读；EPOLLOUT：可写；其他事件按需"],returns:"返回当前就绪事件掩码。",context:"poll 回调",note:"内核侧用 __poll_t/EPOLL*，用户态 pollfd 用 POLLIN 等；不要混用类型。"}]}],versionNoteIds:["poll-mask"],mistakes:[{symptom:"用户态 read 永久卡住，中断来了也不醒。",cause:"没有正确 wake_up、等待队列不是同一个、条件没有更新，或 poll_wait 缺失。",fix:"确认等待队列头唯一；在改变条件后唤醒；用 /proc 或日志确认中断确实到达；检查 poll 回调。",dmesg:"通常无 dmesg；检查中断计数、waitqueue 与用户态 strace。"},{symptom:"非阻塞 read 返回 0 而不是 -EAGAIN，用户态误判 EOF。",cause:"驱动没有检查 O_NONBLOCK，或把“暂无数据”当成 EOF。",fix:"无数据且非阻塞时返回 -EAGAIN；只有真正结束时才返回 0。",dmesg:"通常无 dmesg；用户态 strace 可见返回码。"},{symptom:"高并发下偶发丢事件/惊群。",cause:"检查条件与睡眠之间没有锁保护；wake_up 唤醒所有等待者；条件被多个消费者竞争。",fix:"用锁保护“检查—入队”；根据语义选择 wake_up_interruptible 或 wake_up_interruptible_all，并让消费者在唤醒后重新检查。",dmesg:"通常无固定日志；需要压力测试与跟踪。"}],quizzes:[{id:"block-q1",kind:"single",prompt:"非阻塞 read 在数据未就绪时，驱动通常应该返回什么？",options:[{id:"a",text:"0"},{id:"b",text:"-EAGAIN"},{id:"c",text:"-ENOMEM"},{id:"d",text:"一直睡眠"}],correctIds:["b"],explanation:"非阻塞模式无数据应返回 -EAGAIN；返回 0 会被用户态理解为 EOF。",lessonSlug:"blocking-io",difficulty:"基础"},{id:"block-q2",kind:"multiple",prompt:"实现阻塞读时，哪些做法是合理的？（多选）",options:[{id:"a",text:"用等待队列让进程睡眠"},{id:"b",text:"在条件满足后由中断/生产者唤醒"},{id:"c",text:"在循环中重新检查条件"},{id:"d",text:"在自旋锁临界区里调用 msleep"}],correctIds:["a","b","c"],explanation:"等待队列、唤醒和重新检查条件是基本闭环；自旋锁临界区不能睡眠。",lessonSlug:"blocking-io",difficulty:"基础"},{id:"block-q3",kind:"boolean",prompt:"poll 回调里忘记调用 poll_wait，用户态仍然能在事件到来时自动被唤醒。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"poll_wait 把当前等待项注册到驱动的等待队列；不注册，事件到来时内核不知道要唤醒谁。",lessonSlug:"blocking-io",difficulty:"进阶"}],takeaways:["阻塞读用等待队列睡眠，非阻塞读无数据返回 -EAGAIN。","等待条件要在唤醒后重新检查；poll 回调先 poll_wait 再返回就绪掩码。","丢失唤醒、惊群和持锁睡眠是并发 IO 的高频坑。"],further:[{label:"上一课：DMA",to:"/learn/dma"},{label:"下一课：mmap 与内存映射",to:"/learn/mmap"},{label:"实验：等待队列唤醒",to:"/labs#waitqueue-wakeup"},{label:"实验：poll/select 多路等待",to:"/labs#poll-select"}]},L={slug:"mmap",oneLine:"mmap 把设备内存或内核缓冲区映射进用户虚拟地址空间，用户指针直接访问，不再经过每次 read/write 的拷贝。",analogy:{title:"mmap 像把仓库的一扇门直接开在用户这边",text:"read/write 是每次把货搬进搬出；mmap 则把页表指过去，让用户进程直接看到同一块内存。省掉拷贝，但同步、权限、缓存和生命周期都要驱动自己负责。",mapping:[{concept:"mmap",everyday:"在墙上开一扇直通门"},{concept:"vm_area_struct",everyday:"这扇门的范围说明"},{concept:"remap_pfn_range",everyday:"把门接到指定仓库"},{concept:"页对齐",everyday:"门必须开在整块墙格上"},{concept:"同步",everyday:"两边同时改同一张表要约定"},{concept:"unmap",everyday:"关掉门并回收"}]},why:["摄像头、显示、采集卡等大块数据用 mmap 可以避免 read/write 的多次拷贝。","mmap 不是“自动共享内存”：页表、权限、缓存属性和生命周期都要驱动正确设置。","映射错物理页、长度或偏移，可能让用户看到别的内存，甚至造成安全漏洞。","映射后用户不再经过 read/write，驱动必须另外设计同步与通知机制。"],coreConcepts:[{term:"虚拟内存区域",english:"vm_area_struct / vma",explanation:"描述用户进程的一段虚拟地址范围、权限和偏移。mmap 回调收到 vma，负责把这段范围映射到设备/内核页。"},{term:"页偏移",english:"vm_pgoff",explanation:"用户 mmap 的 offset 以页为单位放在 vm_pgoff。驱动通常要求 offset 页对齐，并把它换算成设备内的页偏移。"},{term:"remap_pfn_range",english:"remap_pfn_range",explanation:"把一段物理页帧映射到用户 vma。适合已知 pfn 的设备/连续内存；pfn 必须来自正确的物理页。"},{term:"DMA 缓冲映射",english:"dma_mmap_coherent",explanation:"把 dma_alloc_coherent 分配的缓冲映射给用户，处理 DMA 地址与 cache 属性。比手写 pfn 更安全，适合 DMA 场景。"},{term:"缓存与权限",english:"cache attributes / vma flags",explanation:"映射的 cache 属性与权限必须与设备/内存类型匹配。用户可写映射要特别小心越界与信息泄露。"},{term:"映射生命周期",english:"mmap lifetime",explanation:"映射建立后，用户可能长期持有指针。驱动卸载/释放缓冲前要确保没有映射仍在使用，通常需要引用计数或强制解除映射。"}],codeSamples:[{id:"dma-mmap",title:"DMA 缓冲映射：dma_mmap_coherent",language:"c",code:`#include <linux/dma-mapping.h>
#include <linux/fs.h>
#include <linux/mm.h>

static int led_mmap(struct file *file, struct vm_area_struct *vma)
{
    struct led_priv *priv = file->private_data;
    unsigned long size = vma->vm_end - vma->vm_start;

    if (vma->vm_pgoff != 0)
        return -EINVAL;
    if (size > priv->size)
        return -EINVAL;

    return dma_mmap_coherent(priv->dev, vma, priv->buf,
                             priv->dma, size);
}`,caption:"学习示意：DMA 缓冲优先用 dma_mmap_coherent；映射长度不能超过实际分配大小，offset 语义要明确。",apiNotes:[{name:"file_operations.mmap",signature:"int (*mmap)(struct file *file, struct vm_area_struct *vma);",args:["file：打开的文件","vma：用户虚拟地址区域"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文",note:"不要在 mmap 回调里睡眠太久；映射成功后用户访问不再经过 read/write。"},{name:"dma_mmap_coherent",signature:"int dma_mmap_coherent(struct device *dev, struct vm_area_struct *vma, void *cpu_addr, dma_addr_t dma_addr, size_t size);",args:["dev：设备","vma：用户区域","cpu_addr：CPU 指针","dma_addr：DMA 地址","size：映射大小"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文",note:"适用于 dma_alloc_coherent 分配的缓冲；不要映射已经释放的缓冲。"}]},{id:"remap-pfn",title:"通用页帧映射：remap_pfn_range",language:"c",code:`#include <linux/mm.h>

/* 假设已分配、页对齐，且生命周期被正确管理 */
static void *kernel_buf;
static size_t buf_size;

static int buf_mmap(struct file *file, struct vm_area_struct *vma)
{
    unsigned long size = vma->vm_end - vma->vm_start;
    unsigned long pfn = virt_to_phys(kernel_buf) >> PAGE_SHIFT;

    (void)file;
    if (vma->vm_pgoff != 0)
        return -EINVAL;
    if (size > buf_size)
        return -EINVAL;

    return remap_pfn_range(vma, vma->vm_start, pfn,
                           size, vma->vm_page_prot);
}`,caption:"学习示意：这里假设 kernel_buf 是可直接映射的连续内核缓冲；设备 MMIO 不能直接对 ioremap 地址套 virt_to_phys，需按设备/架构规则处理。",apiNotes:[{name:"remap_pfn_range",signature:"int remap_pfn_range(struct vm_area_struct *vma, unsigned long addr, unsigned long pfn, unsigned long size, pgprot_t prot);",args:["vma：用户区域","addr：用户起始地址","pfn：物理页帧号","size：字节数","prot：页保护/缓存属性"],returns:"成功返回 0；失败返回负 errno。",context:"进程上下文",note:"pfn 不是虚拟地址；virt_to_phys 只适用于可直接映射的内核地址，设备 MMIO 要另行处理。"},{name:"vm_pgoff",signature:"unsigned long vm_pgoff;",args:["用户 mmap offset >> PAGE_SHIFT"],returns:"无返回值；作为 vma 字段读取。",context:"mmap 回调",note:"不要把它当成字节偏移；需要按页换算。"}]}],versionNoteIds:["mmap-api"],mistakes:[{symptom:"用户 mmap 成功，但访问时 SIGBUS 或读到错误数据。",cause:"映射长度超范围、pfn 错误、缓冲未分配/已释放，或 offset 换算错误。",fix:"检查 vma 长度、vm_pgoff、缓冲生命周期与 pfn 来源；用 /proc/self/maps 与 strace 验证。",dmesg:"可能出现 bad pte / SIGBUS；没有固定日志。"},{symptom:"用户看到旧数据或设备读到未刷新数据。",cause:"cache 属性不匹配，或映射后没有同步协议。",fix:"使用 dma_mmap_coherent 或正确的 vma flags；定义 CPU/设备之间的同步与所有权规则。",dmesg:"通常无 dmesg；需要硬件与缓存一致性分析。"},{symptom:"卸载驱动后用户仍访问映射，系统崩溃。",cause:"映射生命周期长于驱动/缓冲；卸载时没有处理仍存在的 vma。",fix:"用引用计数/打开计数阻止卸载；必要时主动解除映射；不要释放仍被映射的缓冲。",dmesg:"Unable to handle kernel paging request ...（示例）"}],quizzes:[{id:"mmap-q1",kind:"single",prompt:"mmap 映射成功后，用户态访问这块内存还会经过驱动的 read/write 回调吗？",options:[{id:"a",text:"会，每次访问都会回调"},{id:"b",text:"不会，直接访问映射的页"},{id:"c",text:"只有写会回调"},{id:"d",text:"取决于是否使用 ioctl"}],correctIds:["b"],explanation:"mmap 建立的是直接页映射，用户访问不再经过 read/write；同步与通知需要另行设计。",lessonSlug:"mmap",difficulty:"基础"},{id:"mmap-q2",kind:"multiple",prompt:"实现 mmap 时，哪些检查是必要的？（多选）",options:[{id:"a",text:"检查映射长度不超过缓冲大小"},{id:"b",text:"正确处理 vm_pgoff/offset"},{id:"c",text:"确保 pfn/缓冲来源正确且未被释放"},{id:"d",text:"把任意用户指针直接当 pfn"}],correctIds:["a","b","c"],explanation:"长度、偏移、页帧来源与生命周期是 mmap 的核心安全边界；不能把用户指针当 pfn。",lessonSlug:"mmap",difficulty:"基础"},{id:"mmap-q3",kind:"boolean",prompt:"mmap 映射建立后，驱动可以立即释放对应的 DMA 缓冲，用户仍能安全访问。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"映射仍引用这些页；释放缓冲会导致用户访问已释放/复用内存，必须管理映射生命周期。",lessonSlug:"mmap",difficulty:"进阶"}],takeaways:["mmap 用页表把设备/内核缓冲直接映射给用户，绕过 read/write 拷贝。","长度、offset、pfn 来源与缓存属性是安全边界；DMA 缓冲优先 dma_mmap_coherent。","映射生命周期可能长于驱动，卸载/释放前必须处理仍存在的 vma。"],further:[{label:"上一课：阻塞与非阻塞 IO",to:"/learn/blocking-io"},{label:"下一课：调试与日志",to:"/learn/debugging"},{label:"实验：mmap 内存映射",to:"/labs#mmap-mapping"}]},R={slug:"debugging",oneLine:"调试不是“加一句打印”，而是建立证据链：日志、动态调试、ftrace、perf、Oops 与内存检查各回答不同问题。",analogy:{title:"调试像医院检查：体温计、监护仪、CT、尸检各有用途",text:"printk 是体温计，能看大概；dynamic debug 是可开关的监护仪；ftrace 记录函数调用轨迹；perf 看性能热点；Oops 是事故现场报告；KASAN/lockdep 是专门的病理检查。",mapping:[{concept:"printk / dev_*",everyday:"体温计"},{concept:"dynamic debug",everyday:"可开关的监护仪"},{concept:"ftrace",everyday:"调用轨迹记录仪"},{concept:"perf",everyday:"性能热点扫描"},{concept:"Oops",everyday:"事故现场报告"},{concept:"KASAN / lockdep",everyday:"专项病理检查"}]},why:["内核问题往往没有漂亮堆栈；必须靠日志、轨迹与现场信息缩小范围。","在热路径乱打印会改变时序、拖慢系统，甚至掩盖问题。","dynamic debug 和 ftrace 可以在不改代码/少改代码的情况下获得证据。","Oops 的第一现场是 RIP 与 Call Trace，不是最后一行日志。"],coreConcepts:[{term:"printk 等级",english:"printk log level",explanation:"KERN_ERR/WARNING/INFO/DEBUG 等控制日志级别；pr_info/pr_err 与 dev_* 是常用封装。生产代码应避免在热路径大量打印。"},{term:"动态调试",english:"dynamic debug",explanation:"为 pr_debug/dev_dbg 提供运行时开关，按文件、函数、行号选择开启；需要内核配置支持。"},{term:"ftrace",english:"ftrace",explanation:"内核函数跟踪框架，可看函数调用、调度、中断等事件；tracefs 通常在 /sys/kernel/tracing。"},{term:"perf",english:"perf",explanation:"采样性能分析工具，用于找 CPU 热点、调用链与事件计数；适合“哪里慢”，不直接回答“为什么错”。"},{term:"Oops 分析",english:"Oops / panic",explanation:"Oops 给出 RIP、Call Trace、寄存器与错误码。先看第一现场与调用栈，再结合源码和反汇编定位。"},{term:"内存/并发检查器",english:"KASAN / KCSAN / lockdep",explanation:"KASAN 查越界/use-after-free，KCSAN 查数据竞争，lockdep 查锁顺序与上下文错误。它们需要内核配置支持。"}],codeSamples:[{id:"log-code",title:"驱动日志：pr_fmt 与 dev_*",language:"c",code:`#define pr_fmt(fmt) "led_demo: " fmt

#include <linux/module.h>
#include <linux/platform_device.h>

static int led_probe(struct platform_device *pdev)
{
    int ret = 0;

    dev_info(&pdev->dev, "probe start\\n");

    if (ret)
        dev_err(&pdev->dev, "init failed: %d\\n", ret);

    return ret;
}`,caption:"学习示意：dev_* 会带上设备名，便于过滤；生产代码避免在中断/热路径大量打印。",apiNotes:[{name:"pr_fmt",signature:'#define pr_fmt(fmt) "led_demo: " fmt',args:["fmt：后续 pr_* 的格式串前缀"],returns:"宏；编译期拼接。",context:"源文件顶部",note:"必须在包含 printk 相关头文件之前定义，否则可能不生效。"},{name:"dev_info / dev_err",signature:"dev_info(struct device *dev, const char *fmt, ...);",args:["dev：设备","fmt...：格式串与参数"],returns:"无返回值（底层返回 printk 结果，但通常忽略）。",context:"任何上下文；高频调用有性能代价",note:"日志等级要与严重性匹配；不要把正常流程刷成 error。"}]},{id:"debug-commands",title:"dynamic debug 与 ftrace 命令",language:"bash",code:`# 动态调试：按文件开启 pr_debug/dev_dbg
echo 'file drivers/led/* +p' > /sys/kernel/debug/dynamic_debug/control

# ftrace：查看可用 tracer 并跟踪函数
mount -t tracefs nodev /sys/kernel/tracing 2>/dev/null || true
cat /sys/kernel/tracing/available_tracers
echo function > /sys/kernel/tracing/current_tracer
echo 1 > /sys/kernel/tracing/tracing_on
# ... 复现问题 ...
echo 0 > /sys/kernel/tracing/tracing_on
cat /sys/kernel/tracing/trace`,caption:"路径取决于 tracefs/debugfs 挂载方式；脚本不要写死单一目录。",apiNotes:[{name:"dynamic_debug/control",signature:"echo 'file <path> +p' > /sys/kernel/debug/dynamic_debug/control",args:["file：匹配源文件","+p：开启打印；-p 关闭"],returns:"无返回值；写入控制文件。",context:"用户态调试",note:"需要 CONFIG_DYNAMIC_DEBUG；路径与实际编译文件名要匹配。"},{name:"tracefs",signature:"cat /sys/kernel/tracing/trace",args:["无参数"],returns:"输出当前 trace 缓冲。",context:"用户态调试",note:"不同系统可能在 /sys/kernel/debug/tracing；先 mount 或查 /proc/mounts。"}]}],versionNoteIds:["tracefs-path"],mistakes:[{symptom:"加了 pr_debug 但 dmesg 里看不到。",cause:"pr_debug 默认不编译/不输出；dynamic debug 未开启，或日志级别被过滤。",fix:"确认 CONFIG_DYNAMIC_DEBUG；用 dynamic_debug/control 开启；临时用 pr_info 验证路径。",dmesg:"通常无输出；先确认代码真的执行到。"},{symptom:"系统卡顿，日志刷屏。",cause:"在热路径/中断中高频 printk；日志本身改变了时序。",fix:"使用动态调试/ratelimit；只在关键状态打印；把统计放到 debugfs/sysfs。",dmesg:"printk: X messages suppressed（示例）"},{symptom:"Oops 只看最后一行，找不到原因。",cause:"没有看 RIP、Call Trace、寄存器与错误码；日志被后续输出覆盖。",fix:"保存完整 Oops；先看 RIP 附近与第一层 Call Trace；结合符号与反汇编；开启 KASAN/lockdep 复现。",dmesg:"BUG: unable to handle kernel NULL pointer dereference at ...（示例）"}],quizzes:[{id:"debug-q1",kind:"single",prompt:"想在不改代码的情况下开启某个文件的 pr_debug，优先使用什么？",options:[{id:"a",text:"dynamic debug 控制文件"},{id:"b",text:"把 pr_debug 全部改成 printf"},{id:"c",text:"关闭所有中断"},{id:"d",text:"修改用户态程序"}],correctIds:["a"],explanation:"dynamic debug 可以按文件/函数/行号运行时开启 pr_debug/dev_dbg，需要内核配置支持。",lessonSlug:"debugging",difficulty:"基础"},{id:"debug-q2",kind:"multiple",prompt:"分析 Oops 时，哪些信息最关键？（多选）",options:[{id:"a",text:"RIP 附近的指令/符号"},{id:"b",text:"Call Trace"},{id:"c",text:"错误码与寄存器"},{id:"d",text:"最后一条无关的用户态日志"}],correctIds:["a","b","c"],explanation:"RIP、Call Trace、错误码/寄存器构成第一现场；无关日志容易误导。",lessonSlug:"debugging",difficulty:"基础"},{id:"debug-q3",kind:"boolean",prompt:"在中断处理函数里大量 printk 不影响系统时序，可以放心用来定位问题。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"printk 有开销，可能改变时序、放大延迟；中断/热路径应使用 ratelimit 或更轻量的跟踪。",lessonSlug:"debugging",difficulty:"进阶"}],takeaways:["printk 看状态，dynamic debug 按需开启，ftrace 看轨迹，perf 看热点。","Oops 先看 RIP 与 Call Trace；不要只盯最后一行日志。","热路径/中断中少打印，必要时用 ratelimit、tracepoint 或统计接口。"],further:[{label:"上一课：mmap",to:"/learn/mmap"},{label:"下一课：性能与实时性",to:"/learn/performance-rt"},{label:"实验：中断上下半部",to:"/labs#irq-top-bottom"}]},N={slug:"performance-rt",oneLine:"性能不只看平均值：吞吐、延迟与抖动要分开看；实时性关心的是最坏情况，而不是“通常很快”。",analogy:{title:"平均通勤 20 分钟，不代表每天都能准时到",text:"实时系统关心的不是“平均响应多快”，而是“最坏一次会不会超过截止时间”。一次长关中断、一次持锁、一次 page fault，都可能让最坏延迟飙升。",mapping:[{concept:"吞吐",everyday:"每小时能运多少货"},{concept:"延迟",everyday:"一单要等多久"},{concept:"抖动",everyday:"等待时间的波动"},{concept:"抢占",everyday:"能不能被更急的事打断"},{concept:"PREEMPT_RT",everyday:"为“准时”改造的调度系统"},{concept:"cyclictest",everyday:"测最坏等待时间"}]},why:["工业控制、音视频、机器人控制对最坏延迟敏感；平均值好看没有意义。","关中断、持自旋锁、页错误、缓存未命中和优先级反转都会放大延迟。","PREEMPT_RT 改变了内核的可抢占性，但不是“自动实时”；应用与驱动仍要配合。","性能优化必须先用数据定位瓶颈，不能凭感觉改代码。"],coreConcepts:[{term:"吞吐 / 延迟 / 抖动",english:"throughput / latency / jitter",explanation:"吞吐是单位时间处理量，延迟是单次响应时间，抖动是延迟波动。实时系统优先看最坏延迟与抖动。"},{term:"上下文切换",english:"context switch",explanation:"CPU 从一个执行流切到另一个执行流，需要保存/恢复状态。频繁切换有开销，也可能引入调度延迟。"},{term:"中断延迟",english:"interrupt latency",explanation:"从中断发生到处理函数开始执行的时间，受关中断、更高优先级中断、硬件与虚拟化影响。"},{term:"抢占模型",english:"preemption model",explanation:"内核可在编译时选择不同抢占级别：从“只在显式点抢占”到“几乎处处可抢占”。抢占越好，最坏延迟通常越低，但吞吐/复杂度有代价。"},{term:"优先级反转",english:"priority inversion",explanation:"高优先级任务等待低优先级任务持有的锁，而低优先级又被中优先级任务抢占，导致高优先级被间接阻塞。可用优先级继承/设计规避。"},{term:"PREEMPT_RT",english:"PREEMPT_RT",explanation:"一组实时化补丁/配置，减少不可抢占区、把中断处理线程化等。是否可用取决于内核版本、配置与硬件。"}],codeSamples:[{id:"cyclictest",title:"用 cyclictest 观察最坏延迟",language:"bash",code:`# 需要 rt-tests 工具；参数是示例，按目标系统调整
cyclictest -p 80 -m -n -i 1000 -l 10000

# 观察最坏值（Max），不要只看 Avg
# 同时记录 CPU 隔离、负载与内核配置，结果才有可比性`,caption:"学习示意：没有记录负载与配置的延迟数字不可比较；先建立基线，再改一项变量。",apiNotes:[{name:"cyclictest",signature:"cyclictest -p <prio> -m -n -i <interval_us> -l <loops>",args:["-p：实时优先级","-m：锁定内存","-n：使用 clock_nanosleep","-i：间隔微秒","-l：循环次数"],returns:"输出延迟统计；具体格式以 rt-tests 版本为准。",context:"用户态性能测试",note:"需要相应权限与实时调度配置；测试结果受 CPU 隔离、负载、虚拟化影响。"}]},{id:"irq-latency",title:"驱动侧：缩短不可抢占/关中断窗口",language:"c",code:`static irqreturn_t sensor_irq(int irq, void *dev_id)
{
    struct sensor *priv = dev_id;

    /* 上半部只做最小确认，耗时处理交给线程化/工作队列 */
    priv->timestamp = ktime_get();
    schedule_work(&priv->work);

    return IRQ_HANDLED;
}`,caption:"学习示意：上半部越短，关中断/延迟窗口越小；但下半部积压也会影响端到端延迟。",apiNotes:[{name:"ktime_get",signature:"ktime_t ktime_get(void);",args:["无参数"],returns:"返回单调时钟时间。",context:"任何上下文",note:"记录时间戳本身很轻，但不要在中断里做格式化/打印等重活。"}]}],versionNoteIds:["preempt-rt"],mistakes:[{symptom:"平均延迟很低，但偶发超时。",cause:"只看平均值；最坏延迟被关中断、锁、页错误、调度或虚拟化放大。",fix:"记录 max/p99/p99.9；控制变量；用 cyclictest、ftrace、perf 找最坏路径。",dmesg:"通常无固定日志；需要 trace 与延迟统计。"},{symptom:"打开 PREEMPT_RT 后仍有超时。",cause:"应用优先级/CPU 隔离/中断线程优先级没配好；驱动仍有长临界区或关中断。",fix:"检查线程优先级、IRQ 线程、CPU 隔离、锁与关中断窗口；RT 不是自动保证。",dmesg:"可能无固定日志；用 cyclictest 与 ftrace 对比。"},{symptom:"高优先级任务被低优先级任务间接阻塞。",cause:"优先级反转：高优先级等锁，低优先级持锁被中优先级抢占。",fix:"缩短临界区、使用优先级继承（如 rt_mutex）、重新设计共享资源。",dmesg:"通常无固定日志；lockdep/rt 分析可辅助。"}],quizzes:[{id:"perf-q1",kind:"single",prompt:"评估实时性时，最应该关注哪个指标？",options:[{id:"a",text:"平均延迟"},{id:"b",text:"最坏延迟与抖动"},{id:"c",text:"CPU 主频"},{id:"d",text:"日志条数"}],correctIds:["b"],explanation:"实时性由最坏情况决定；平均延迟低但偶发超时仍然不满足截止时间。",lessonSlug:"performance-rt",difficulty:"基础"},{id:"perf-q2",kind:"multiple",prompt:"哪些因素可能放大中断/调度延迟？（多选）",options:[{id:"a",text:"长时间关中断"},{id:"b",text:"长临界区/自旋锁"},{id:"c",text:"page fault 或缓存未命中"},{id:"d",text:"把日志等级调低"}],correctIds:["a","b","c"],explanation:"关中断、长临界区、缺页/缓存未命中都会放大最坏延迟；日志等级本身不是直接因素。",lessonSlug:"performance-rt",difficulty:"基础"},{id:"perf-q3",kind:"boolean",prompt:"启用 PREEMPT_RT 后，所有应用都自动获得确定性的最坏延迟保证。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"PREEMPT_RT 改善内核可抢占性，但应用优先级、CPU 隔离、驱动临界区与硬件仍影响最坏延迟。",lessonSlug:"performance-rt",difficulty:"进阶"}],takeaways:["实时性看最坏延迟与抖动，不看平均值。","关中断、长临界区、页错误与优先级反转都会放大延迟。","PREEMPT_RT 是配置与改造的一部分，不是自动实时保证。"],further:[{label:"上一课：调试与日志",to:"/learn/debugging"},{label:"下一课：安全与稳定性",to:"/learn/security"},{label:"实验：中断上下半部",to:"/labs#irq-top-bottom"}]},q={slug:"security",oneLine:"内核安全的第一原则是：不信任用户输入，不泄漏内核内存，不在对象仍被引用时释放它。",analogy:{title:"驱动像银行柜台：先验身份，再办业务，最后核对账目",text:"用户参数是客户递进来的材料，必须验证；共享对象像账户，要有引用计数；卸载像关店，必须确认没有客户还在办理业务。任何一步省掉，都可能变成越界、UAF 或竞态。",mapping:[{concept:"用户输入",everyday:"客户递来的材料"},{concept:"长度/边界检查",everyday:"核对金额与页数"},{concept:"引用计数",everyday:"账户当前有多少人持有"},{concept:"UAF",everyday:"账户注销后仍有人取钱"},{concept:"竞态",everyday:"两个人同时改同一笔账"},{concept:"卸载安全",everyday:"关店前确认没人还在办业务"}]},why:["内核漏洞往往不是“复杂算法错”，而是长度、边界、生命周期和并发这类基础问题。","驱动直接接触用户输入与硬件，攻击面比普通应用更大。","一个 UAF 或越界写可能让整机崩溃，甚至被利用提权。","“测试时没崩”不能证明安全；需要代码审查、KASAN/KCSAN、lockdep 与压力测试。"],coreConcepts:[{term:"用户输入边界",english:"untrusted input",explanation:"ioctl 参数、sysfs 文本、read/write 长度都不可信。先校验长度、范围、空指针与溢出，再使用。"},{term:"整数溢出",english:"integer overflow",explanation:"长度相乘/相加可能溢出，导致分配变小而拷贝变大。使用 check_mul_overflow/check_add_overflow 或明确的边界检查。"},{term:"引用计数",english:"reference counting",explanation:"对象被多个执行流/文件持有时，用 kref/refcount 管理生命周期；最后一个引用释放时才销毁。"},{term:"UAF",english:"use-after-free",explanation:"对象释放后仍被访问。常见于并发释放、卸载未等待、回调仍挂起。KASAN 能帮助发现。"},{term:"信息泄漏",english:"information leak",explanation:"把未初始化的内核内存拷贝给用户，可能泄漏地址/密钥。拷贝前初始化或只拷贝有效字段。"},{term:"卸载安全",english:"safe unload",explanation:"卸载前停止新访问、注销接口、等待进行中的操作、释放资源；顺序错误会留下悬空指针。"}],codeSamples:[{id:"kref",title:"引用计数：最后一个引用才释放",language:"c",code:`#include <linux/kref.h>
#include <linux/slab.h>

struct led_priv {
    struct kref ref;
    int brightness;
};

static void led_release(struct kref *ref)
{
    struct led_priv *priv = container_of(ref, struct led_priv, ref);

    kfree(priv);
}

static int led_open(struct inode *inode, struct file *file)
{
    struct led_priv *priv = /* 从 cdev/device 获取 */ NULL;

    (void)inode;
    if (!priv)
        return -ENODEV;

    kref_get(&priv->ref);
    file->private_data = priv;
    return 0;
}

static int led_close(struct inode *inode, struct file *file)
{
    struct led_priv *priv = file->private_data;

    (void)inode;
    kref_put(&priv->ref, led_release);
    return 0;
}`,caption:"学习示意：open 增加引用，release 减少引用；最后一个引用释放对象。真实代码还要处理并发获取与设备查找。",apiNotes:[{name:"kref_get",signature:"void kref_get(struct kref *kref);",args:["kref：引用计数对象"],returns:"无返回值。",context:"进程/中断上下文；需确保对象仍然有效",note:"不能在对象已经释放后再 get；获取路径必须有锁或已有引用保护。"},{name:"kref_put",signature:"int kref_put(struct kref *kref, void (*release)(struct kref *kref));",args:["kref：引用计数对象","release：最后一个引用时的释放回调"],returns:"返回 1 表示本次调用触发了 release；否则 0。",context:"进程/中断上下文；release 的上下文取决于调用者",note:"release 回调不能睡眠，除非能保证在进程上下文；不要把复杂清理放在可能的中断上下文。"}]}],versionNoteIds:["hardened-usercopy"],mistakes:[{symptom:"用户传入超大长度后内核崩溃或内存被破坏。",cause:"长度未校验、整数溢出、分配大小与拷贝长度不一致。",fix:"使用 check_*_overflow；限制最大长度；copy_*_user 使用实际分配大小；失败返回 -EINVAL/-EFAULT。",dmesg:"KASAN: slab-out-of-bounds ...（示例，需开启 KASAN）"},{symptom:"卸载模块后仍收到回调/中断，系统崩溃。",cause:"卸载前没有停中断/取消工作/等待引用归零；对象释放后回调仍运行。",fix:"先注销接口、停硬件、free_irq/cancel_work_sync，再释放对象；用引用计数阻止过早释放。",dmesg:"BUG: unable to handle kernel paging request ...（示例）"},{symptom:"copy_to_user 把未初始化字节返回给用户。",cause:"结构体有 padding 或未初始化字段，直接整体拷贝。",fix:"拷贝前 memset 或只拷贝有效字段；检查结构体布局与 padding。",dmesg:"通常无 dmesg；需要代码审查与初始化检查。"}],quizzes:[{id:"sec-q1",kind:"single",prompt:"用户通过 ioctl 传入一个长度字段，驱动第一步应该做什么？",options:[{id:"a",text:"直接按该长度 kmalloc"},{id:"b",text:"校验长度、范围与溢出，再决定是否分配"},{id:"c",text:"把长度直接写入硬件寄存器"},{id:"d",text:"忽略长度，固定拷贝 4KB"}],correctIds:["b"],explanation:"用户输入不可信；长度要先校验并防止整数溢出，再分配/拷贝。",lessonSlug:"security",difficulty:"基础"},{id:"sec-q2",kind:"multiple",prompt:"哪些做法有助于避免 UAF？（多选）",options:[{id:"a",text:"用引用计数管理对象生命周期"},{id:"b",text:"卸载前等待进行中的回调/工作结束"},{id:"c",text:"释放后把指针置空并停止新引用"},{id:"d",text:"在对象释放后继续使用缓存指针"}],correctIds:["a","b","c"],explanation:"引用计数、停止新访问、等待回调与置空指针能降低 UAF；释放后继续使用正是 UAF。",lessonSlug:"security",difficulty:"基础"},{id:"sec-q3",kind:"boolean",prompt:"把整个内核结构体直接 copy_to_user 给用户是安全的，即使其中包含未初始化 padding。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"未初始化 padding 可能泄漏内核数据；应初始化或只拷贝明确的有效字段。",lessonSlug:"security",difficulty:"进阶"}],takeaways:["用户输入不可信：长度、范围、溢出、空指针都要校验。","对象生命周期用引用计数与锁保护；卸载前停止新访问并等待回调结束。","不要向用户泄漏未初始化内核内存；KASAN/KCSAN/lockdep 是辅助证据。"],further:[{label:"上一课：性能与实时性",to:"/learn/performance-rt"},{label:"下一课：移植与升级",to:"/learn/porting"},{label:"实验：字符设备生命周期",to:"/labs#char-device-lifecycle"}]},D={slug:"porting",oneLine:"移植不是“把旧代码贴到新内核”，而是按版本核对 API、设备树绑定与配置，建立可复现的验证与回滚流程。",analogy:{title:"搬家不是把家具硬塞进新房子，而是先量尺寸、改接口、再逐件验收",text:"新内核可能改了接口、删了旧 helper、变了设备树绑定。先列清单（调用哪些 API）、量尺寸（目标内核头文件/绑定）、做适配（最小改动），最后逐项验收并保留回滚。",mapping:[{concept:"版本差异",everyday:"新房子的尺寸"},{concept:"API 变更",everyday:"家具接口不匹配"},{concept:"设备树适配",everyday:"重新布置线路"},{concept:"构建验证",everyday:"逐件试装"},{concept:"回归测试",everyday:"入住前验收"},{concept:"回滚",everyday:"保留旧房钥匙"}]},why:["内核内部 API 不保证稳定；旧教程/旧 BSP 代码在新内核上经常编译失败或行为变化。","设备树绑定也可能演进；同样的属性在新内核可能不再被接受。","移植需要证据：目标版本、构建日志、运行日志、测试结果与回滚方案缺一不可。","“能编译”不等于“能工作”；probe、数据通路、并发与卸载都要验证。"],coreConcepts:[{term:"内核内部 API",english:"internal kernel API",explanation:"函数签名、结构体字段、宏都可能变化；没有跨版本稳定保证。移植时以目标内核头文件与源码为准。"},{term:"稳定 ABI",english:"stable ABI",explanation:"用户态系统调用/ABI、部分设备树绑定与 sysfs 接口相对稳定，但边界因子系统而异。不能把“稳定”理解为“永远不变”。"},{term:"设备树绑定",english:"device tree binding",explanation:"属性名、cell 数量、必填项可能随 binding 文档变化；迁移时要查目标内核的 Documentation/devicetree/bindings。"},{term:"目标构建",english:"build against target",explanation:"必须用目标内核的 build 目录与配置编译，不能用宿主机另一版内核代替；架构/交叉编译也要一致。"},{term:"回归测试",english:"regression test",explanation:"每次移植后验证 probe、读写、中断、DMA、卸载、并发与错误路径；保留测试脚本与日志。"},{term:"回滚",english:"rollback",explanation:"保留旧内核/旧模块/旧 dtb 与配置；升级失败时能快速回到可工作状态。"}],codeSamples:[{id:"porting-check",title:"移植核查命令（示例）",language:"bash",code:`# 1. 确认目标内核与配置
uname -r
zcat /proc/config.gz | grep -E 'CONFIG_MODULE_SIG|CONFIG_OF|CONFIG_PREEMPT'

# 2. 用目标内核头文件构建
make -C /lib/modules/$(uname -r)/build M=$PWD modules

# 3. 查目标内核里的 API/字段
grep -R "class_create" /lib/modules/$(uname -r)/build/include/linux/device/

# 4. 查模块元数据与依赖
modinfo ./led_demo.ko
modprobe --show-depends led_demo

# 5. 运行验证：dmesg、设备节点、sysfs、卸载
sudo insmod ./led_demo.ko
sudo dmesg | tail -30
ls -l /dev/led_demo /sys/class/led_demo 2>/dev/null
sudo rmmod led_demo`,caption:"学习示意：命令中的路径/模块名需替换；重点是“目标版本 + 目标头文件 + 可回滚验证”。",apiNotes:[{name:"uname -r",signature:"uname -r",args:["无参数"],returns:"输出当前运行内核版本。",context:"用户态",note:"模块必须与运行内核的版本/配置匹配；容器内看到的不一定是目标板内核。"},{name:"make -C ... M=...",signature:"make -C /lib/modules/$(uname -r)/build M=$PWD modules",args:["-C：内核构建目录","M：外部模块源码目录"],returns:"成功返回 0；失败返回非 0 并输出编译错误。",context:"用户态构建",note:"交叉编译时 KDIR/ARCH/CROSS_COMPILE 都要指向目标环境。"}]},{id:"porting-matrix",title:"一次移植的最小验证矩阵",language:"text",code:`[ ] 目标内核版本 / 架构 / 配置已记录
[ ] 模块用目标 build 目录编译通过
[ ] insmod 返回 0，dmesg 无异常
[ ] probe 执行，资源获取成功
[ ] /dev 或 /sys 接口按预期出现
[ ] 读/写/ioctl 基本功能通过
[ ] 中断/DMA/并发路径有压力测试
[ ] rmmod 成功，无残留/崩溃
[ ] 旧版本可回滚（旧内核/旧模块/旧 dtb）`,caption:"学习示意：把“能编译”与“能工作”分开验收；每项都保留命令与输出证据。",apiNotes:[]}],versionNoteIds:["api-stability"],mistakes:[{symptom:"旧驱动在新内核编译失败。",cause:"API 签名/字段/宏变化，或旧 helper 被移除。",fix:"查目标内核头文件与 git 历史；做最小适配；不要用宏强行绕过类型检查。",dmesg:"编译错误：too few arguments / unknown field / implicit declaration（示例）"},{symptom:"编译通过，但 probe 不执行或设备不工作。",cause:"设备树 binding 变化、compatible 不匹配、资源 cell 数变化，或配置项未开启。",fix:"对照目标 binding 文档与 dts；检查 status/compatible/资源；看 deferred probe。",dmesg:"probe deferred / failed to get resource（示例）"},{symptom:"升级后偶发崩溃，回滚困难。",cause:"没有保留旧内核/旧模块/旧 dtb；测试只覆盖 happy path。",fix:"升级前备份并记录回滚步骤；加入并发/错误/卸载测试；保留可复现日志。",dmesg:"可能无固定日志；需要 KASAN/lockdep 与版本对比。"}],quizzes:[{id:"port-q1",kind:"single",prompt:"移植内核模块时，最可靠的 API 依据是什么？",options:[{id:"a",text:"几年前博客里的代码"},{id:"b",text:"目标内核的头文件、源码与 binding 文档"},{id:"c",text:"记忆中的函数签名"},{id:"d",text:"另一个架构的 BSP"}],correctIds:["b"],explanation:"内核内部 API 不稳定；目标版本的头文件/源码与绑定文档才是依据。",lessonSlug:"porting",difficulty:"基础"},{id:"port-q2",kind:"multiple",prompt:"一次移植验收应包含哪些内容？（多选）",options:[{id:"a",text:"目标内核构建通过"},{id:"b",text:"probe/资源/设备节点验证"},{id:"c",text:"读写/中断/卸载与错误路径"},{id:"d",text:"只看编译成功即可"}],correctIds:["a","b","c"],explanation:"编译只是第一步；probe、功能、并发、卸载与回滚都要验证。",lessonSlug:"porting",difficulty:"基础"},{id:"port-q3",kind:"boolean",prompt:"内核内部 API 与用户态系统调用 ABI 一样，保证跨版本稳定。",options:[{id:"true",text:"正确"},{id:"false",text:"错误"}],correctIds:["false"],explanation:"用户态 ABI 相对稳定；内核内部 API 没有跨版本稳定保证，移植必须按目标版本核对。",lessonSlug:"porting",difficulty:"进阶"}],takeaways:["移植以目标内核头文件、源码与 binding 文档为准，不背旧 API。","编译通过只是第一步；probe、功能、并发、卸载与回滚都要验收。","保留旧内核/旧模块/旧 dtb 与日志，升级必须可回滚。"],further:[{label:"上一课：安全与稳定性",to:"/learn/security"},{label:"回到：学习路径",to:"/paths"},{label:"实验：platform 匹配",to:"/labs#platform-match"}]},Y={[_.slug]:_,[g.slug]:g,[f.slug]:f,[v.slug]:v,[y.slug]:y,[x.slug]:x,[b.slug]:b,[h.slug]:h,[I.slug]:I,[k.slug]:k,[E.slug]:E,[S.slug]:S,[O.slug]:O,[P.slug]:P,[C.slug]:C,[A.slug]:A,[L.slug]:L,[R.slug]:R,[N.slug]:N,[q.slug]:q,[D.slug]:D};function te(t){return t?Y[t]:void 0}export{ee as Q,te as g,Y as l};
