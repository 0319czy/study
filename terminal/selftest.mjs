/**
 * /terminal/ 模拟器回归测试:node terminal/selftest.mjs
 * 只测纯逻辑,不需要浏览器;页面加载与渲染另用 headless Chrome 检查。
 */
import { createTerminal } from './sim.mjs';

let fails = 0;
function check(label, condition, extra) {
  if (!condition) {
    fails += 1;
    console.log('FAIL ' + label + (extra ? ' :: ' + extra : ''));
  } else {
    console.log('ok   ' + label);
  }
}

// PowerShell
let term = createTerminal('powershell');
let r = term.exec('Get-Location');
check('PowerShell Get-Location', r.output === 'C:\\Users\\learner', r.output);
r = term.exec('Get-ChildItem');
check('PowerShell Get-ChildItem 含带空格目录', r.output.includes('My Notes'), r.output);
r = term.exec('Set-Location "My Notes"');
check('PowerShell 进入带空格目录', r.cwd === '/home/learner/My Notes', r.cwd);
r = term.exec('Get-Content readme.txt');
check('PowerShell 读取带空格目录内文件', r.output.includes('space path works'), r.output);
r = term.exec('echo hello > out.txt');
check('PowerShell 重定向写入', Object.prototype.hasOwnProperty.call(term.getState().files, '/home/learner/My Notes/out.txt'));
r = term.exec('ghost-command');
check('PowerShell 命令不存在退出码 127', r.exitCode === 127, String(r.exitCode));
r = term.exec('$LASTEXITCODE');
check('PowerShell $LASTEXITCODE 显示 127', r.output === '127', r.output);
check('PowerShell 四项任务全部达成', term.checkTasks().every(function (t) { return t.done; }));

// CMD
term = createTerminal('cmd');
r = term.exec('cd /d "C:\\Users\\learner\\My Notes"');
check('CMD cd /d 带空格路径', r.cwd === '/home/learner/My Notes', r.output + ' ' + r.cwd);
r = term.exec('dir');
check('CMD dir 列出 readme', r.output.includes('readme.txt'), r.output);
r = term.exec('type readme.txt');
check('CMD type 读取 readme', r.output.includes('space path works'), r.output);
r = term.exec('echo hello > out.txt');
check('CMD 重定向写入', Object.prototype.hasOwnProperty.call(term.getState().files, '/home/learner/My Notes/out.txt'));
r = term.exec('ghost');
check('CMD 命令不存在退出码 9009', r.exitCode === 9009, String(r.exitCode));
r = term.exec('%ERRORLEVEL%');
check('CMD %ERRORLEVEL% 显示 9009', r.output === '9009', r.output);
check('CMD 四项任务全部达成', term.checkTasks().every(function (t) { return t.done; }));

// Bash
term = createTerminal('bash');
r = term.exec('cd "My Notes"');
check('Bash 进入带空格目录', r.cwd === '/home/learner/My Notes', r.cwd);
r = term.exec('pwd');
check('Bash pwd', r.output === '/home/learner/My Notes', r.output);
r = term.exec('ls');
check('Bash ls 列出 readme', r.output.includes('readme.txt'), r.output);
r = term.exec('cat readme.txt');
check('Bash cat 读取 readme', r.output.includes('space path works'), r.output);
r = term.exec('echo hello > out.txt');
check('Bash 重定向写入', Object.prototype.hasOwnProperty.call(term.getState().files, '/home/learner/My Notes/out.txt'));
r = term.exec('ghost-command');
check('Bash 命令不存在退出码 127', r.exitCode === 127, String(r.exitCode));
r = term.exec('$?');
check('Bash $? 显示 127', r.output === '127', r.output);
check('Bash 四项任务全部达成', term.checkTasks().every(function (t) { return t.done; }));

// 边界
term = createTerminal('bash');
r = term.exec('cd "No Such"');
check('不存在目录返回非 0', r.exitCode === 1, String(r.exitCode));
r = term.exec('cat missing.txt');
check('不存在文件返回非 0', r.exitCode === 1, String(r.exitCode));
term.reset();
check('reset 清空 out.txt', !Object.prototype.hasOwnProperty.call(term.getState().files, '/home/learner/My Notes/out.txt'));

console.log(fails === 0 ? 'TERMINAL_SELFTEST_PASS' : 'TERMINAL_SELFTEST_FAIL ' + fails);
process.exit(fails === 0 ? 0 : 1);
