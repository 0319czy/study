/* 教学用模拟终端:不执行真实命令,只返回固定/可预测输出。 */
(function(){
  var shells=document.querySelectorAll('.term-shell');
  shells.forEach(function(root){
    var mode=root.dataset.shell||'linux';
    var out=root.querySelector('.term-out');
    var input=root.querySelector('.term-line input');
    var promptEl=root.querySelector('.term-prompt');
    var home=mode==='linux'?'/home/student':(mode==='powershell'?'C:\\Users\\Student':'C:\\Users\\Student');
    var cwd=home, hist=[], hi=0;
    var fs={
      '/home/student':{'notes.txt':'嵌入式学习笔记\n1. 先跑通工具链\n2. 再做最小闭环\n','readme.md':'# 学习工作台\n从终端开始。','projects':null,'Documents':null},
      '/home/student/projects':{'demo.c':'#include <stdio.h>\nint main(void){puts("hello");return 0;}\n'},
      '/home/student/Documents':{'todo.md':'- 练习 ls / cd / grep\n- 写一个脚本\n'}
    };
    var psFs={
      'C:\\Users\\Student':{'notes.txt':'PowerShell notes\r\nGet-ChildItem\r\n','readme.md':'# PowerShell\r\n','Documents':null,'projects':null},
      'C:\\Users\\Student\\Documents':{'todo.md':'- Get-ChildItem\r\n- Select-String\r\n'},
      'C:\\Users\\Student\\projects':{'demo.ps1':'param($Name="world")\r\nWrite-Output "hello $Name"\r\n'}
    };
    var cmdFs={
      'C:\\Users\\Student':{'notes.txt':'CMD notes\r\ndir\r\n','readme.md':'# CMD\r\n','Documents':null,'projects':null},
      'C:\\Users\\Student\\Documents':{'todo.md':'- dir\r\n- findstr\r\n'},
      'C:\\Users\\Student\\projects':{'demo.bat':'@echo off\r\necho hello %1\r\n'}
    };
    var F=mode==='linux'?fs:(mode==='powershell'?psFs:cmdFs);
    function prompt(){return mode==='linux'?(cwd==='/home/student'?'student@lab:~$':cwd.replace('/home/student','~')+'$'):(mode==='powershell'?'PS '+cwd+'>':'C:\\Users\\Student>');}
    function setPrompt(){promptEl.textContent=prompt();}
    function line(t,cls){var s=document.createElement('span');if(cls)s.className=cls;s.textContent=t+'\n';out.appendChild(s);out.scrollTop=out.scrollHeight;}
    function err(t){line(t,'err');}
    function entries(p){var o=F[p]||{};return Object.keys(o).sort();}
    function norm(p){if(!p)return cwd;if(p==='~')return '/home/student';if(p==='.')return cwd;if(p==='..'){if(p==='/'||cwd===home)return cwd;return cwd.slice(0,cwd.lastIndexOf('/'))||'/';}if(p.charAt(0)==='/')return p.replace(/\/+$/,'')||'/';return (cwd==='/'?'':cwd)+'/'+p;}
    function list(p){var e=entries(p);if(!e.length){err('（空目录）');return;}e.forEach(function(n){var isDir=F[p][n]===null;line((isDir?'d ':'- ')+n,'dim');});}
    function read(p){var v=F[p]&&F[p][p.split('/').pop()];if(v==null){err('cat: '+p+': No such file or directory');return;}line(v);}
    function run(raw){
      var cmd=raw.trim(); if(!cmd)return;
      line(prompt()+' '+cmd,'cmd');
      if(cmd==='clear'||cmd==='cls'){out.textContent='';return;}
      var parts=cmd.split(/\s+/), c=parts[0], a=parts.slice(1);
      if(c==='help'||c==='--help'){line('模拟命令: help clear pwd/ls/cd/cat/echo/mkdir/touch/rm/cp/mv uname/whoami/date/grep/ps/df/free; PowerShell: Get-Location/Get-ChildItem/Set-Location/Get-Content/Write-Output/Get-Process/Get-Service/Get-Date; CMD: dir/cd/type/echo/ver/whoami/ipconfig/ping/tasklist/set','ok');return;}
      if(mode==='linux'){
        if(c==='pwd'){line(cwd);return;}
        if(c==='whoami'){line('student');return;}
        if(c==='date'){line(new Date().toString());return;}
        if(c==='uname'){line('Linux lab 6.8.0-generic #1 SMP x86_64 GNU/Linux');return;}
        if(c==='ls'){if(a[0]==='-l'||a[0]==='-la'){line('total 8');line('drwxr-xr-x 2 student student 4096 notes','dim');line('-rw-r--r-- 1 student student  128 readme.md','dim');line('drwxr-xr-x 2 student student 4096 projects','dim');line('drwxr-xr-x 2 student student 4096 Documents','dim');}else list(cwd);return;}
        if(c==='cd'){var n=norm(a[0]||'~');if(F[n]!==undefined){cwd=n;setPrompt();}else err('cd: '+n+': No such file or directory');return;}
        if(c==='cat'){read(norm(a[0]));return;}
        if(c==='echo'){line(a.join(' '));return;}
        if(c==='mkdir'){line('mkdir: 模拟器不修改文件系统（示例命令只演示输出）','dim');return;}
        if(c==='touch'){line('touch: 模拟器不修改文件系统','dim');return;}
        if(c==='rm'||c==='cp'||c==='mv'){line(c+': 模拟器不修改文件系统','dim');return;}
        if(c==='grep'){line('notes.txt:1:嵌入式学习笔记');line('notes.txt:2:1. 先跑通工具链');return;}
        if(c==='ps'){line('  PID TTY          TIME CMD');line(' 1024 pts/0    00:00:00 bash');line(' 1180 pts/0    00:00:00 ps');return;}
        if(c==='df'){line('Filesystem     1K-blocks     Used Available Use% Mounted on');line('/dev/sda1       51200000 18200000  30400000  38% /');return;}
        if(c==='free'){line('              total        used        free      shared  buff/cache');line('Mem:        8000000     2100000     3900000      120000     2000000');return;}
      }
      if(mode==='powershell'){
        if(/^(pwd|Get-Location)$/i.test(c)){line(cwd);return;}
        if(/^Get-ChildItem$/i.test(c)||/^gci$/i.test(c)||/^ls$/i.test(c)||/^dir$/i.test(c)){line('    Directory: '+cwd+'\n');line('Mode   LastWriteTime        Length Name','dim');line('d----- 2026/12/1 10:00        Documents','dim');line('d----- 2026/12/1 10:00        projects','dim');line('-a---- 2026/12/1 10:00     128 notes.txt');line('-a---- 2026/12/1 10:00      64 readme.md');return;}
        if(/^Set-Location$/i.test(c)||/^cd$/i.test(c)){line('Set-Location: 模拟器不修改目录（只演示输出）','dim');return;}
        if(/^Get-Content$/i.test(c)){line('嵌入式学习笔记');line('1. 先跑通工具链');return;}
        if(/^Write-Output$/i.test(c)||/^Write-Host$/i.test(c)){line(a.join(' ').replace(/^["']|["']$/g,''));return;}
        if(/^Get-Process$/i.test(c)){line('Handles  NPM(K)    PM(K)      WS(K)     CPU(s)     Id  SI ProcessName');line('    512      22    12000      30000       0.12   1024   1 pwsh');return;}
        if(/^Get-Service$/i.test(c)){line('Status   Name               DisplayName');line('Running  Audiosrv           Windows Audio');line('Stopped  Spooler            Print Spooler');return;}
        if(/^Get-Date$/i.test(c)){line(new Date().toString());return;}
        if(/^whoami$/i.test(c)){line('desktop\\student');return;}
        if(/^Test-Connection$/i.test(c)||/^ping$/i.test(c)){line('Source        Destination     IPV4Address      Bytes    Time(ms)');line('DESKTOP       example.com     93.184.216.34    32       18');return;}
      }
      if(mode==='cmd'){
        if(/^dir$/i.test(c)){line(' Volume in drive C has no label.');line(' Directory of '+cwd+'\n');line('2026/12/01  10:00    <DIR>          Documents');line('2026/12/01  10:00    <DIR>          projects');line('2026/12/01  10:00               128 notes.txt');line('               2 File(s)            512 bytes');return;}
        if(/^cd$/i.test(c)||/^chdir$/i.test(c)){line(cwd);return;}
        if(/^echo$/i.test(c)){line(a.join(' '));return;}
        if(/^type$/i.test(c)){line('嵌入式学习笔记');line('1. 先跑通工具链');return;}
        if(/^ver$/i.test(c)){line('Microsoft Windows [Version 10.0.19045.0]');return;}
        if(/^whoami$/i.test(c)){line('desktop\\student');return;}
        if(/^ipconfig$/i.test(c)){line('Windows IP Configuration\n');line('Ethernet adapter Ethernet:');line('   IPv4 Address. . . . . . . . . . . : 192.168.1.20');line('   Subnet Mask . . . . . . . . . . . : 255.255.255.0');return;}
        if(/^ping$/i.test(c)){line('Pinging example.com [93.184.216.34] with 32 bytes of data:');line('Reply from 93.184.216.34: bytes=32 time=18ms TTL=56');return;}
        if(/^tasklist$/i.test(c)){line('Image Name                     PID Session Name        Mem Usage');line('System Idle Process              0 Services                   8 K');line('explorer.exe                  1024 Console            120,000 K');return;}
        if(/^set$/i.test(c)){line('USERNAME=student');line('COMPUTERNAME=DESKTOP');line('PATH=C:\\Windows\\system32;C:\\Windows');return;}
      }
      err('模拟器未实现该命令。真实用法请看本页命令表;输入 help 查看已支持命令。');
    }
    input.addEventListener('keydown',function(e){
      if(e.key==='Enter'){var v=input.value;input.value='';if(v.trim()){hist.push(v);hi=hist.length;}run(v);}
      else if(e.key==='ArrowUp'){if(hi>0){hi--;input.value=hist[hi]||'';e.preventDefault();}}
      else if(e.key==='ArrowDown'){if(hi<hist.length-1){hi++;input.value=hist[hi]||'';}else{hi=hist.length;input.value='';}e.preventDefault();}
    });
    root.querySelectorAll('[data-term-cmd]').forEach(function(b){b.addEventListener('click',function(){input.value=b.dataset.termCmd;input.focus();});});
    setPrompt();
    line('教学模拟终端 · '+mode+' · 输入 help 查看支持命令','dim');
    line('注意:这里不会执行真实系统命令,只演示输出。','dim');
  });
})();
