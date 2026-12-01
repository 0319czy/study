import{r as t,j as e,c as u,B as l}from"./index-CV9l89Qk.js";import{C as m}from"./Callout-CMpOUpGr.js";import{C as d}from"./CodeBlock-BTItSc67.js";import{F as g}from"./flask-conical-DzY4vEke.js";import{H as _,C as c}from"./hard-drive-CK_nAUkj.js";import{T as o}from"./triangle-alert-DZ3wwqnV.js";import{C as h}from"./chevron-down-DksLzSTU.js";import{L as f}from"./list-checks-B6tosOoc.js";import"./lightbulb-JsCGZLEK.js";import"./info-BKXNlH3U.js";import"./check-CXbPrDDy.js";const i=[{slug:"led-char-device",title:"LED 字符设备",english:"LED Character Device",category:"字符设备",difficulty:"入门",summary:"从设备号、cdev、file_operations 到 /dev 节点，完成一个可读写的 LED 字符设备最小闭环。",hardware:"SoC GPIO 驱动一颗 LED；GPIO 极性以原理图为准。",goals:["注册字符设备并自动创建 /dev 节点","用 read/write 控制亮度/开关","验证卸载清理顺序"],dts:{language:"dts",title:"设备树片段",source:`led_demo: led-demo {
    compatible = "acme,led-demo";
    led-gpios = <&gpio1 12 GPIO_ACTIVE_HIGH>;
};`},code:{language:"c",title:"驱动骨架",source:`static const struct file_operations led_fops = {
    .owner = THIS_MODULE,
    .open = led_open,
    .release = led_release,
    .read = led_read,
    .write = led_write,
};

/* alloc_chrdev_region + cdev_add + class_create + device_create */
/* probe 中初始化 GPIO，read/write 只处理有效范围 */`},verify:["dmesg 看到 major/minor 与 probe 日志","ls -l /dev/led_demo","echo 1 > /dev/led_demo 后量测 GPIO"],dmesg:`[ 240.001] led_demo: major=240 minor=0
[ 240.002] led_demo: /dev/led_demo ready`,pitfalls:["class_create 参数随版本变化","忘记检查 device_create 的 ERR_PTR","卸载顺序反了导致残留节点"],boundaries:"GPIO 引脚、极性与寄存器地址必须按板级原理图与 SoC 手册替换；本案例未在真实板卡编译验证。"},{slug:"gpio-key-irq",title:"GPIO 按键中断",english:"GPIO Key Interrupt",category:"中断",difficulty:"入门",summary:"按键触发 GPIO 中断，上半部只做最小确认，下半部完成消抖与事件上报。",hardware:"按键接 GPIO，按下拉低；需要上拉/消抖按硬件设计。",goals:["用 gpiod_to_irq + request_irq 注册中断","用 workqueue/threaded IRQ 做消抖","处理共享中断与返回值"],dts:{language:"dts",title:"设备树片段",source:`key {
    compatible = "acme,gpio-key";
    key-gpios = <&gpio1 5 GPIO_ACTIVE_LOW>;
    interrupt-parent = <&gpio1>;
    interrupts = <5 2>;
};`},code:{language:"c",title:"中断骨架",source:`static irqreturn_t key_irq(int irq, void *dev_id)
{
    schedule_work(&key_work);
    return IRQ_HANDLED;
}

/* request_irq(irq, key_irq, IRQF_TRIGGER_FALLING, "key", priv) */
/* workqueue 中消抖，再 wake_up 等待队列 */`},verify:["cat /proc/interrupts 看计数","按按键后 dmesg/事件计数增加","卸载后中断不再触发"],dmesg:`[ 312.004] key: irq 42 handled
[ 312.020] key: debounce work queued`,pitfalls:["上半部睡眠","共享中断返回错误","消抖时间与硬件不匹配"],boundaries:"GPIO 编号与中断触发方式必须按板级设计；中断共享/唤醒配置需实测。"},{slug:"i2c-th02",title:"I2C 温湿度读取",english:"I2C Temperature & Humidity",category:"总线",difficulty:"进阶",summary:"在 I2C 总线上匹配传感器，读取 ID 与测量寄存器，处理 ACK、错误码与上电时序。",hardware:"I2C 温湿度传感器，7 位地址与寄存器表以数据手册为准。",goals:["写 i2c_driver 与 of_match_table","用 smbus/i2c_transfer 读取寄存器","用 i2cdetect/i2cget 分步验证"],dts:{language:"dts",title:"设备树片段",source:`&i2c1 {
    status = "okay";
    sensor@48 {
        compatible = "acme,th02";
        reg = <0x48>;
    };
};`},code:{language:"c",title:"读取骨架",source:`static int th02_probe(struct i2c_client *client)
{
    int id = i2c_smbus_read_byte_data(client, 0x00);

    if (id < 0)
        return id;
    dev_info(&client->dev, "chip id=%02x\\n", id);
    return 0;
}`},verify:["i2cdetect -y 1 看到 0x48","i2cget -y 1 0x48 0x00","驱动 probe 日志与读数合理"],dmesg:`th02 1-0048: chip id=0x50
th02 1-0048: probe ok`,pitfalls:["把 8 位写地址当 7 位地址","寄存器命令写错","probe 签名与目标内核不一致"],boundaries:"传感器型号、地址、寄存器与转换公式必须按数据手册；示例 ID 为虚构。"},{slug:"spi-panel",title:"SPI 屏幕驱动",english:"SPI Display Panel",category:"总线",difficulty:"进阶",summary:"通过 SPI 发送初始化序列与像素数据，重点处理 mode、片选、速率与传输缓冲生命周期。",hardware:"SPI 显示屏，CS/SCLK/MOSI 及可选 DC/RST 引脚按模块手册。",goals:["设置 SPI mode/速率/bits","组合多个 spi_transfer","用逻辑分析仪验证 CS/SCLK/MOSI"],dts:{language:"dts",title:"设备树片段",source:`&spi1 {
    status = "okay";
    display@0 {
        compatible = "acme,spi-panel";
        reg = <0>;
        spi-max-frequency = <1000000>;
        spi-cpol;
        spi-cpha;
    };
};`},code:{language:"c",title:"传输骨架",source:`spi->mode = SPI_MODE_0;
spi->max_speed_hz = 1000000;
spi->bits_per_word = 8;
ret = spi_setup(spi);
if (ret)
    return ret;

ret = spi_write_then_read(spi, cmd, sizeof(cmd), rx, sizeof(rx));`},verify:["逻辑分析仪看 CS/SCLK/MOSI","降低速率验证","屏幕初始化命令无 NACK 概念，但需看返回码"],dmesg:`panel spi1.0: mode=0 speed=1000000
panel spi1.0: init sequence sent`,pitfalls:["mode 与从设备不匹配","片选编号错","传输缓冲在完成前被释放"],boundaries:"屏幕初始化序列与引脚定义因模组而异；示例不是完整显示驱动。"},{slug:"platform-dt",title:"平台驱动 + 设备树",english:"Platform Driver + DT",category:"平台驱动",difficulty:"进阶",summary:"用 compatible 匹配平台设备，在 probe 中获取寄存器/中断/时钟，并设计可回滚的失败路径。",hardware:"SoC 片上外设，寄存器与中断号来自 SoC 手册与 dts。",goals:["of_match_table 匹配","platform_get_resource/platform_get_irq","probe 失败回滚与 remove 顺序"],dts:{language:"dts",title:"设备树片段",source:`acme_led: led@100000 {
    compatible = "acme,gpio-led";
    reg = <0x100000 0x1000>;
    interrupts = <12 2>;
    clocks = <&clk_led>;
};`},code:{language:"c",title:"probe 骨架",source:`static int led_probe(struct platform_device *pdev)
{
    struct resource *res = platform_get_resource(pdev, IORESOURCE_MEM, 0);
    int irq = platform_get_irq(pdev, 0);

    if (!res || irq < 0)
        return -ENODEV;
    /* devm_ioremap_resource、devm_request_threaded_irq ... */
    return 0;
}`},verify:["/sys/bus/platform/devices 出现设备","driver 目录绑定成功","probe/remove 日志与资源释放正确"],dmesg:`acme-led 100000.led: probe start
acme-led 100000.led: probe ok`,pitfalls:["compatible 不匹配","资源索引错","remove 签名/顺序错误"],boundaries:"寄存器地址、中断与时钟必须按 SoC 手册；probe 代码为骨架，不保证跨版本编译。"},{slug:"waitqueue-read",title:"等待队列阻塞读",english:"Blocking Read with Wait Queue",category:"阻塞 IO",difficulty:"进阶",summary:"无数据时让进程睡眠，中断到来后唤醒；同时支持 O_NONBLOCK 与 poll。",hardware:"任意会产生数据的中断/传感器；示例用软件生产者。",goals:["实现阻塞/非阻塞读","避免丢失唤醒","poll 注册等待并报告就绪"],code:{language:"c",title:"read/poll 骨架",source:`if (!data_ready) {
    if (file->f_flags & O_NONBLOCK)
        return -EAGAIN;
    if (wait_event_interruptible(read_wq, data_ready))
        return -ERESTARTSYS;
}

/* 中断/生产者：data_ready = 1; wake_up_interruptible(&read_wq); */`},verify:["阻塞 read 在无数据时挂起","写入数据后 read 返回","O_NONBLOCK 下立即返回 -EAGAIN"],dmesg:"通常无 dmesg；用 strace 与线程状态观察。",pitfalls:["唤醒丢失","条件不与锁配合","非阻塞返回 0 被误判 EOF"],boundaries:"示例省略锁与缓冲管理；真实驱动需处理并发消费者与关闭竞态。"},{slug:"dma-serial",title:"DMA 串口搬运",english:"DMA UART Transfer",category:"DMA",difficulty:"进阶",summary:"用 DMA 把串口 FIFO 数据搬到内存，完成中断后同步、解除映射并唤醒读者。",hardware:"支持 DMA 的 UART 控制器；通道与请求线来自 SoC 手册。",goals:["正确映射 DMA 缓冲","处理完成中断与错误","在释放前停止 DMA"],code:{language:"c",title:"流式 DMA 骨架",source:`addr = dma_map_single(dev, buf, len, DMA_FROM_DEVICE);
if (dma_mapping_error(dev, addr))
    return -ENOMEM;

/* 启动 UART DMA，等待完成中断 */
dma_sync_single_for_cpu(dev, addr, len, DMA_FROM_DEVICE);
dma_unmap_single(dev, addr, len, DMA_FROM_DEVICE);`},verify:["大流量下无丢字节","DMA 完成中断计数与长度一致","卸载时无 UAF"],dmesg:`uart-dma: rx complete len=256
uart-dma: unmap ok`,pitfalls:["方向/同步错误","设备仍写时释放缓冲","IOMMU 地址未用 DMA API"],boundaries:"DMA 通道、请求线、缓存一致性与 UART 寄存器必须按 SoC 手册；示例不含完整控制器驱动。"}],x=["全部",...Array.from(new Set(i.map(a=>a.category)))];function w(){const[a,n]=t.useState("全部"),p=t.useMemo(()=>a==="全部"?i:i.filter(r=>r.category===a),[a]);return e.jsxs("div",{className:"container cases-page",children:[e.jsx("header",{className:"page-hero page-hero-simple",children:e.jsxs("div",{className:"page-hero-copy",children:[e.jsxs("span",{className:"eyebrow",children:[e.jsx(g,{size:14,"aria-hidden":"true"})," FIELD NOTES"]}),e.jsx("h1",{children:"实战案例"}),e.jsx("p",{children:"七个从设备树到用户态验证的案例骨架。每个案例都写明硬件假设、驱动代码、验证命令、典型 dmesg 与边界； 它们是学习脚手架，不是“已在所有板卡跑通”的成品项目。"}),e.jsxs("div",{className:"page-hero-meta",children:[e.jsxs("span",{children:[e.jsx(_,{size:15,"aria-hidden":"true"}),i.length," 个案例"]}),e.jsxs("span",{children:[e.jsx(c,{size:15,"aria-hidden":"true"}),"ARM64 为主"]}),e.jsxs("span",{children:[e.jsx(o,{size:15,"aria-hidden":"true"}),"需按板卡实测"]})]})]})}),e.jsx(m,{tone:"warn",title:"先读边界，再抄代码",children:"案例中的 GPIO 编号、I2C 地址、SPI 模式、寄存器与中断 cell 都是占位示例。真实值必须来自原理图、SoC 手册与设备树绑定文档； 代码未在本机编译真实内核模块。"}),e.jsx("div",{className:"filter-bar",role:"group","aria-label":"按类别筛选案例",children:x.map(r=>e.jsx("button",{type:"button",className:u("filter-chip",a===r&&"is-active"),"aria-pressed":a===r,onClick:()=>n(r),children:r},r))}),e.jsx("div",{className:"case-grid",children:p.map(r=>e.jsxs("article",{className:"case-card",children:[e.jsxs("header",{className:"case-card-head",children:[e.jsxs("div",{children:[e.jsx(l,{tone:"driver",children:r.category}),e.jsx(l,{tone:"neutral",children:r.difficulty})]}),e.jsx("span",{className:"case-english",children:r.english})]}),e.jsx("h2",{children:r.title}),e.jsx("p",{children:r.summary}),e.jsxs("div",{className:"case-hardware",children:[e.jsx(c,{size:14,"aria-hidden":"true"}),e.jsx("span",{children:r.hardware})]}),e.jsxs("div",{className:"case-goals",children:[e.jsx("span",{children:"你会练到"}),e.jsx("ul",{children:r.goals.map(s=>e.jsx("li",{children:s},s))})]}),e.jsxs("details",{className:"case-details",children:[e.jsxs("summary",{children:["展开设备树、驱动骨架与验证 ",e.jsx(h,{size:16,"aria-hidden":"true"})]}),r.dts?e.jsx(d,{code:r.dts.source,language:r.dts.language,title:r.dts.title}):null,e.jsx(d,{code:r.code.source,language:r.code.language,title:r.code.title}),e.jsxs("div",{className:"case-verify",children:[e.jsxs("strong",{children:[e.jsx(f,{size:15,"aria-hidden":"true"}),"验证顺序"]}),e.jsx("ol",{children:r.verify.map(s=>e.jsx("li",{children:s},s))})]}),e.jsx(d,{code:r.dmesg,language:"text",title:"典型 dmesg（教学示意）"}),e.jsxs("div",{className:"case-pitfalls",children:[e.jsx("strong",{children:"常见坑"}),e.jsx("ul",{children:r.pitfalls.map(s=>e.jsx("li",{children:s},s))})]}),e.jsxs("p",{className:"case-boundary",children:[e.jsx(o,{size:14,"aria-hidden":"true"}),r.boundaries]})]})]},r.slug))})]})}export{w as default};
