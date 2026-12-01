const a=[{id:"class-create",title:"class_create() 的参数",area:"字符设备 / 设备节点",baseline:"Linux 6.4+ 起，常见写法只需要类名",legacy:'旧内核常见 class_create(THIS_MODULE, "name")',code:`led_class = class_create("gpio_led");
if (IS_ERR(led_class))
    return PTR_ERR(led_class);`,impact:"从旧代码迁移时会出现参数数量不匹配；不要靠猜，直接看当前内核 include/linux/device/class.h。",caveat:"不同发行版可能回移植补丁；以实际编译所用头文件为准。"},{id:"syscall-abi",title:"系统调用号与 ABI",area:"用户态 / 内核态边界",baseline:"Linux 6.x：用户态通过 libc 或 syscall() 使用架构维护的 ABI",legacy:"不同架构、32/64 位兼容层的 syscall 编号可能不同",code:`long n = syscall(SYS_read, fd, buf, len);
if (n < 0)
    perror("read");`,language:"c",impact:"硬编码 syscall 编号在跨架构或兼容层时容易出错；驱动本身不应依赖用户态 syscall 编号。",caveat:"SYS_read 由 libc/内核头文件提供；具体编号因架构与 ABI 而异，这里只做定位提示。"},{id:"module-signature",title:"模块签名与 taint 策略",area:"内核模块 / 加载",baseline:"6.x 常见发行版可能启用 CONFIG_MODULE_SIG 与 Secure Boot 策略",legacy:"旧内核/发行版对未签名模块可能更宽松，但仍可能给内核打上 taint 标记",code:`modinfo hello.ko
sudo insmod hello.ko
sudo dmesg | tail`,language:"bash",impact:"未签名或树外模块可能被拒绝，或让内核进入 tainted 状态；加载成功不等于环境干净。",caveat:"是否强制签名取决于内核配置、Secure Boot 与发行版策略，不能一概而论。"},{id:"unlocked-ioctl",title:"ioctl 回调与 BKL 时代",area:"字符设备 / 控制命令",baseline:"现代 6.x 驱动实现 unlocked_ioctl，不再依赖大内核锁",legacy:"更早的驱动可能实现 ioctl，并依赖历史上的大内核锁（BKL）语义",code:`static long led_ioctl(struct file *file,
                         unsigned int cmd,
                         unsigned long arg)
{
    /* 解析命令与用户参数 */
    return -ENOTTY;
}`,language:"c",impact:"unlocked 意味着并发保护由驱动自己负责；迁移旧代码时要重新检查锁与用户指针。",caveat:"这是历史背景说明；具体旧内核行为以对应版本源码为准。"},{id:"spinlock-variants",title:"自旋锁变体与中断",area:"并发 / 自旋锁",baseline:"6.x：与硬中断共享数据时常用 spin_lock_irqsave/spin_unlock_irqrestore",legacy:"数据不与中断共享、或中断已关闭时，可能只用 spin_lock/spin_unlock",code:`unsigned long flags;

spin_lock_irqsave(&led_lock, flags);
/* 访问共享数据 */
spin_unlock_irqrestore(&led_lock, flags);`,language:"c",impact:"选错变体可能死锁、丢中断或放大中断延迟；锁保护的是数据，不是代码行。",caveat:"锁的选择取决于上下文与共享对象，不是固定模板。"},{id:"irq-deferred",title:"中断下半部的选择",area:"中断 / 延迟工作",baseline:"6.x：tasklet、workqueue、threaded IRQ 都可选，按上下文与延迟目标选择",legacy:"旧代码常一律使用 tasklet；现代驱动更常用 threaded IRQ 或 workqueue",code:`ret = request_threaded_irq(irq, NULL, thread_fn,
        IRQF_TRIGGER_FALLING | IRQF_ONESHOT,
        "key", priv);`,language:"c",impact:"下半部机制决定能否睡眠、调度延迟与代码复杂度；tasklet 在软中断上下文不能睡眠。",caveat:"tasklet 仍存在但不应滥用；选择要看内核配置、实时性要求与硬件行为。"},{id:"timer-setup",title:"timer_setup 与旧定时器 API",area:"内核时间 / 定时器",baseline:"Linux 4.15+ 推荐 timer_setup(&timer, callback, flags)",legacy:"旧代码常见 init_timer() 再填写 timer.function / timer.data",code:`static struct timer_list led_timer;

timer_setup(&led_timer, led_timer_fn, 0);
mod_timer(&led_timer, jiffies + msecs_to_jiffies(500));`,language:"c",impact:"旧写法在新内核上可能编译失败或字段不可用；定时器回调运行在软中断上下文。",caveat:"回调不能睡眠；模块卸载前必须 del_timer_sync 并确认回调不再运行。"},{id:"of-match-data",title:"设备树匹配与 match data",area:"设备树 / 驱动匹配",baseline:"6.x：of_match_table 提供 compatible，驱动用 device_get_match_data 等 helper 取数据",legacy:"旧代码常先 of_match_device() 再读取 match->data",code:`static const struct of_device_id led_of_match[] = {
    { .compatible = "acme,gpio-led" },
    { }
};
MODULE_DEVICE_TABLE(of, led_of_match);`,language:"c",impact:"compatible 是设备树与驱动之间的字符串契约；改错一个字符就可能导致 probe 不执行。",caveat:"helper 的可用性与签名以目标内核头文件为准；不是所有平台都用设备树。"},{id:"platform-remove",title:"platform_driver.remove 返回值",area:"平台驱动 / 生命周期",baseline:"6.x 不同小版本对 remove 回调返回值有演进；以目标 struct platform_driver 为准",legacy:"旧代码常见 int remove(struct platform_device *)",code:`/* 以目标内核头文件为准，不要照抄旧签名 */
static void led_remove(struct platform_device *pdev)
{
    /* 先停硬件，再释放资源 */
}`,language:"c",impact:"签名不匹配会编译失败；卸载顺序与资源释放比“抄对签名”更关键。",caveat:"本站不把 remove 返回值写成跨版本固定事实；迁移时直接看目标头文件。"},{id:"i2c-probe",title:"i2c_driver 的 probe 签名",area:"I2C / 驱动注册",baseline:"6.x 不同小版本对 .probe / .probe_new 的迁移状态不同；以 struct i2c_driver 为准",legacy:"旧代码常见两参数 probe 或 probe_new",code:`static int th02_probe(struct i2c_client *client)
{
    /* 单参数示意，不代表所有 6.x 小版本 */
    return 0;
}`,language:"c",impact:"签名不匹配会编译失败；compatible 不匹配则 probe 根本不会执行。",caveat:"这里只给单参数示意；迁移时检查目标内核的 i2c_driver 定义。"},{id:"usb-api",title:"USB 驱动注册与 URB",area:"USB / 主机侧",baseline:"6.x：usb_driver + probe/disconnect；数据传输围绕 URB 组织",legacy:"核心模型长期稳定，但具体 helper 与 class driver 支持随版本/配置变化",code:`static struct usb_driver my_driver = {
    .name = "myusb",
    .probe = my_probe,
    .disconnect = my_disconnect,
    .id_table = my_ids,
};
module_usb_driver(my_driver);`,language:"c",impact:"USB 匹配的是 interface，不是“设备文件”；VID/PID 与 class 匹配决定 probe。",caveat:"以目标内核 include/linux/usb.h 与 USB 文档为准；示例 ID 为虚构。"},{id:"dma-api",title:"通用 DMA API 与总线专用 API",area:"DMA / 内存",baseline:"现代驱动优先使用通用 dma_* API（dma_alloc_coherent/dma_map_single）",legacy:"旧代码可能使用 pci_* 或架构专用 DMA 映射 helper",code:`dma_addr_t dma_handle;
void *buf = dma_alloc_coherent(dev, size, &dma_handle, GFP_KERNEL);
if (!buf)
    return -ENOMEM;`,language:"c",impact:"通用 API 处理 IOMMU/地址转换/一致性；直接使用物理地址容易在 IOMMU 或高地址场景出错。",caveat:"一致性与流式映射的选择取决于缓冲生命周期和设备能力；具体以 DMA-API 文档为准。"},{id:"poll-mask",title:"poll 回调与 __poll_t",area:"阻塞 IO / poll",baseline:"6.x：poll 回调返回 __poll_t，使用 EPOLLIN/EPOLLOUT 等掩码",legacy:"旧代码可能使用 POLLIN/POLLOUT 或 unsigned int 返回",code:`static __poll_t led_poll(struct file *file, poll_table *wait)
{
    __poll_t mask = 0;
    poll_wait(file, &read_wq, wait);
    if (data_ready)
        mask |= EPOLLIN | EPOLLRDNORM;
    return mask;
}`,language:"c",impact:"返回掩码要与用户态 poll/select 的事件对应；忘记 poll_wait 会导致永远不就绪。",caveat:"具体类型/宏以目标内核头文件为准；不要混用用户态 pollfd 与内核 poll_table。"},{id:"mmap-api",title:"mmap 回调与旧 nopage",area:"内存映射 / 字符设备",baseline:"现代 6.x：file_operations.mmap + remap_pfn_range 或 dma_mmap_coherent",legacy:"非常旧的代码可能使用 nopage 回调（早已移除）",code:`static int led_mmap(struct file *file, struct vm_area_struct *vma)
{
    return remap_pfn_range(vma, vma->vm_start,
            pfn, size, vma->vm_page_prot);
}`,language:"c",impact:"mmap 建立直接映射后，用户访问不再经过 read/write；驱动必须自行处理同步、权限与缓存属性。",caveat:"pfn 必须来自正确的物理/设备页；DMA 缓冲优先 dma_mmap_coherent。"},{id:"tracefs-path",title:"tracefs 与 debugfs 路径",area:"调试 / ftrace",baseline:"6.x 常见 tracefs 挂载在 /sys/kernel/tracing，也可能在 debugfs 下",legacy:"旧系统/脚本常写死 /sys/kernel/debug/tracing",code:`mount -t tracefs nodev /sys/kernel/tracing
cat /sys/kernel/tracing/trace`,language:"bash",impact:"路径随发行版/挂载方式变化；脚本写死路径会“找不到 trace”。",caveat:"以 mount、/proc/mounts 与实际内核配置为准。"},{id:"preempt-rt",title:"抢占模型与 PREEMPT_RT",area:"性能 / 实时性",baseline:"6.x 提供多种抢占配置；PREEMPT_RT 支持与具体版本/配置相关",legacy:"旧版本通常需要外部 RT patch 才能获得完整实时特性",code:"cyclictest -p 80 -m -n -i 1000 -l 10000",language:"bash",impact:"“平均延迟低”不等于“最坏延迟可接受”；关中断、自旋锁与页错误都会放大抖动。",caveat:"不把“6.x = 实时内核”当结论；以目标内核配置与版本说明为准。"},{id:"hardened-usercopy",title:"hardened usercopy 与越界检查",area:"安全 / 用户拷贝",baseline:"6.x 可能启用 hardened usercopy，对用户拷贝范围做额外检查",legacy:"旧内核/配置的检查较弱，越界拷贝可能更隐蔽",code:`if (copy_to_user(ubuf, kbuf, len))
    return -EFAULT;`,language:"c",impact:"即使有检查，驱动仍必须自己验证长度、对象边界与生命周期；不能依赖“内核会拦住”。",caveat:"是否启用取决于内核配置与发行版；不要把安全寄托在单一检查上。"},{id:"api-stability",title:"内核内部 API 与稳定 ABI",area:"移植 / 升级",baseline:"内核内部 API 不保证稳定；用户态 syscall/ABI 与部分设备树绑定更稳定",legacy:"旧教程的 API 可能在新内核被重命名、改参数或删除",code:`grep -R "class_create" include/linux/device/
modinfo ./driver.ko`,language:"bash",impact:"移植不能靠背 API；要查目标内核头文件、binding 文档与 git 历史。",caveat:"稳定 ABI 的边界随子系统而异；以 Documentation/ABI 与具体绑定为准。"},{id:"proc-ops",title:"procfs 的 proc_ops",area:"调试接口 / procfs",baseline:"Linux 5.6+ 推荐 struct proc_ops",legacy:"更早的内核常用 struct file_operations 注册 proc 文件",code:`static const struct proc_ops led_proc_ops = {
    .proc_read = led_read,
    .proc_write = led_write,
};
proc_create("gpio_led", 0644, NULL, &led_proc_ops);`,impact:"字段名从 .read/.write 变为 .proc_read/.proc_write；混用会编译失败。",caveat:"procfs 适合小型调试信息，不应替代正式设备接口。"},{id:"gpiod",title:"GPIO 描述符 API",area:"GPIO / pinctrl",baseline:"新驱动优先 gpiod_get / gpiod_set_value",legacy:"旧代码常见 gpio_request / gpio_direction_output / gpio_set_value",code:`struct gpio_desc *led;
led = devm_gpiod_get(dev, "led", GPIOD_OUT_LOW);
if (IS_ERR(led))
    return PTR_ERR(led);

gpiod_set_value(led, 1);`,impact:"旧整数 GPIO API 在部分内核配置下不可用；迁移时还要处理 GPIO_ACTIVE_LOW 等极性语义。",caveat:"gpiod 的具体可用性取决于内核版本与配置；示例不覆盖所有 SoC。"},{id:"sysfs-emit",title:"sysfs_emit() 与缓冲区",area:"sysfs / 属性",baseline:"Linux 5.10+ 推荐 sysfs_emit(buf, ...)",legacy:"旧代码常用 sprintf / scnprintf 写 sysfs 缓冲区",code:`static ssize_t brightness_show(struct device *dev,
        struct device_attribute *attr, char *buf)
{
    return sysfs_emit(buf, "%d\\n", brightness);
}
static DEVICE_ATTR_RO(brightness);`,impact:"sysfs 缓冲区通常只有一页；用 sprintf 写超长内容会破坏边界。",caveat:"sysfs 是小型文本属性接口，不适合传大块二进制数据。"}],t=[{id:"x86",platform:"x86",title:"ACPI 与 PCI 主导",points:["板级描述常见 ACPI 表，而不是默认依赖设备树。","中断常见 IOAPIC / MSI/MSI-X；PCI 枚举通常由固件与内核共同完成。","写“通用驱动”时，不要假设 /proc/device-tree 一定存在。"],caveat:"x86 也可以启用设备树（例如部分嵌入式场景），这里只描述常见桌面/服务器路径。"},{id:"arm64",platform:"ARM64",title:"设备树与 SoC 复用",points:["大量板卡用 dts/dtsi 描述引脚、时钟、电源与中断。","中断常见 GIC；外设驱动常配合 pinctrl、clock、reset 子系统。","DMA 侧常见 SMMU/IOMMU，cache 一致性要按具体 SoC 处理。"],caveat:"树莓派、i.MX、RK 等平台差异很大；示例只做定位提示，不是板级手册。"},{id:"riscv",platform:"RISC-V",title:"设备树 + PLIC/APLIC",points:["常见启动方式同样依赖设备树描述硬件。","中断控制器可能是 PLIC、APLIC 或 CLINT 相关组合，不能照搬 GIC 代码。","SoC 驱动与固件生态仍在快速演进，优先查对应内核版本与厂商 BSP。"],caveat:"RISC-V 平台碎片化明显；涉及中断、DMA 时必须核对具体 SoC 手册。"}],i=new Map(a.map(e=>[e.id,e]));export{a,t as p,i as v};
