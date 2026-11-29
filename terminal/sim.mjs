/**
 * /terminal/ 页内教学模拟器(纯逻辑,不接触真实文件、进程或网络)
 * ------------------------------------------------------------
 * 只解析一小部分受控命令,用于练习:当前目录、列目录、看文件、带空格路径、
 * 一行重定向、退出码。进程/管道/删除等不在模拟范围内,页面正文会说明。
 *
 * 浏览器:页面以 <script type="module"> 导入 createTerminal。
 * 测试:node 可直接 import 本文件调用 createTerminal,不需要 DOM。
 */

export const VIRTUAL_ROOT = '/home/learner';

const SHELLS = ['powershell', 'cmd', 'bash'];

const INITIAL_FILES = {
  '/home/learner': { type: 'dir' },
  '/home/learner/notes.txt': { type: 'file', content: 'remember to save your work\n' },
  '/home/learner/My Notes': { type: 'dir' },
  '/home/learner/My Notes/readme.txt': { type: 'file', content: 'space path works\n' },
  '/home/learner/data': { type: 'dir' },
  '/home/learner/data/sensor.csv': {
    type: 'file',
    content: 'timestamp,temp_c,hum_pct\n2026-11-29T08:00:00,23.1,55.0\n2026-11-29T08:02:00,abc,54.0\n',
  },
};

function normalizePath(path) {
  const parts = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') {
      parts.pop();
      continue;
    }
    parts.push(part);
  }
  return '/' + parts.join('/');
}

function displayPath(path, shell) {
  const rest = path.slice(VIRTUAL_ROOT.length).replace(/^\//, '');
  const tail = rest ? '\\' + rest.split('/').join('\\') : '';
  if (shell === 'bash') return path;
  return 'C:\\Users\\learner' + tail;
}

function promptFor(shell, cwd) {
  const shown = displayPath(cwd, shell);
  if (shell === 'powershell') return 'PS ' + shown + '> ';
  if (shell === 'cmd') return shown + '>';
  return 'learner@workshop:' + (cwd === VIRTUAL_ROOT ? '~' : shown) + '$ ';
}

function tokenize(line) {
  const tokens = [];
  const re = /"[^"]*"|'[^']*'|\S+/g;
  let match;
  while ((match = re.exec(line)) !== null) {
    let token = match[0];
    if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
      token = token.slice(1, -1);
    }
    tokens.push(token);
  }
  return tokens;
}

function splitRedirect(line) {
  const match = line.match(/^(.*?)(>>|>)\s*("[^"]*"|'[^']*'|\S+)\s*$/);
  if (!match) return { command: line, append: false, target: null };
  return { command: match[1].trim(), append: match[2] === '>>', target: match[3] };
}

export function createTerminal(shell = 'powershell') {
  if (!SHELLS.includes(shell)) throw new Error('unknown shell: ' + shell);

  const files = new Map();
  let cwd = VIRTUAL_ROOT;
  let exitCode = 0;
  let everError = false;
  let readReadme = false;
  let redirected = false;
  let lastOutput = '';
  let history = [];

  function resetFiles() {
    files.clear();
    for (const [path, entry] of Object.entries(INITIAL_FILES)) {
      files.set(path, { type: entry.type, content: entry.content });
    }
  }

  function reset() {
    resetFiles();
    cwd = VIRTUAL_ROOT;
    exitCode = 0;
    everError = false;
    readReadme = false;
    redirected = false;
    lastOutput = '';
    history = [];
  }

  function setShell(next) {
    if (!SHELLS.includes(next)) throw new Error('unknown shell: ' + next);
    shell = next;
  }

  function resolve(raw) {
    if (!raw) return null;
    let value = raw.replace(/\\/g, '/');
    if (/^[A-Za-z]:/.test(value)) {
      value = value.slice(2) || '/';
      if (value === '/Users/learner' || value.startsWith('/Users/learner/')) {
        value = value.slice('/Users/learner'.length) || '/';
      }
    }
    if (value === '~') return VIRTUAL_ROOT;
    if (value.startsWith('~')) value = VIRTUAL_ROOT + value.slice(1);
    if (value.startsWith('/')) {
      if (value === VIRTUAL_ROOT || value.startsWith(VIRTUAL_ROOT + '/')) return normalizePath(value);
      return normalizePath(VIRTUAL_ROOT + '/' + value.replace(/^\/+/, ''));
    }
    return normalizePath(cwd + '/' + value);
  }

  function listDir(path) {
    const dir = files.get(path);
    if (!dir) return { error: '目录不存在: ' + path };
    if (dir.type !== 'dir') return { error: '不是目录: ' + path };
    const names = [];
    for (const key of files.keys()) {
      if (key === path) continue;
      const parent = key.slice(0, key.lastIndexOf('/')) || '/';
      if (parent !== path) continue;
      const name = key.slice(key.lastIndexOf('/') + 1);
      names.push(name + (files.get(key).type === 'dir' ? '/' : ''));
    }
    names.sort();
    return { output: names.join('\n') };
  }

  function readFile(path) {
    const file = files.get(path);
    if (!file) return { error: '文件不存在: ' + path };
    if (file.type === 'dir') return { error: '是目录,不是文件: ' + path };
    return { output: file.content.replace(/\n$/, '') };
  }

  function writeFile(path, content, append) {
    const parent = path.slice(0, path.lastIndexOf('/')) || '/';
    const parentEntry = files.get(parent);
    if (!parentEntry || parentEntry.type !== 'dir') {
      return { error: '父目录不存在: ' + parent };
    }
    const old = files.get(path);
    if (old && old.type === 'dir') return { error: '目标是一个目录: ' + path };
    const previous = old && old.type === 'file' ? old.content : '';
    files.set(path, { type: 'file', content: append ? previous + content + '\n' : content + '\n' });
    return { output: '' };
  }

  function result(output) {
    return { output: output, error: null };
  }

  function failure(message) {
    return { output: '', error: message };
  }

  function makeOutcome(output, isError, command) {
    if (isError) {
      if (command === 'ghost' || command === 'ghost-command') {
        exitCode = shell === 'cmd' ? 9009 : 127;
      } else {
        exitCode = 1;
      }
      everError = true;
      lastOutput = output;
      return {
        output: output,
        exitCode: exitCode,
        cwd: cwd,
        prompt: promptFor(shell, cwd),
        displayCwd: displayPath(cwd, shell),
      };
    }
    exitCode = 0;
    lastOutput = output;
    return {
      output: output,
      exitCode: exitCode,
      cwd: cwd,
      prompt: promptFor(shell, cwd),
      displayCwd: displayPath(cwd, shell),
    };
  }

  function exec(rawLine) {
    const line = String(rawLine || '').trim();
    if (!line) return makeOutcome('', false, '');
    history.push(line);

    if (line === '$LASTEXITCODE' || line === '$?') {
      if (shell === 'powershell') {
        const text = line === '$LASTEXITCODE' ? String(exitCode) : exitCode === 0 ? 'True' : 'False';
        return makeOutcome(text, false, '');
      }
      if (shell === 'bash') return makeOutcome(String(exitCode), false, '');
    }
    if (line === '%ERRORLEVEL%' && shell === 'cmd') {
      return makeOutcome(String(exitCode), false, '');
    }

    const split = splitRedirect(line);
    const tokens = tokenize(split.command);
    if (tokens.length === 0) return makeOutcome('', false, '');

    let command = tokens[0];
    if (shell !== 'bash') command = command.toLowerCase();
    const args = tokens.slice(1);
    let outcome;

    if (command === 'get-location' || command === 'pwd') {
      outcome = result(displayPath(cwd, shell));
    } else if (command === 'cd' && args.length === 0) {
      if (shell === 'bash') {
        cwd = VIRTUAL_ROOT;
        outcome = result('');
      } else {
        outcome = result(displayPath(cwd, shell));
      }
    } else if (command === 'set-location' || command === 'cd') {
      let target = args[0] || VIRTUAL_ROOT;
      if (shell === 'cmd' && target.toLowerCase() === '/d') target = args[1] || VIRTUAL_ROOT;
      const path = resolve(target);
      const entry = files.get(path);
      if (!entry || entry.type !== 'dir') {
        outcome = failure('目录不存在: ' + displayPath(path, shell));
      } else {
        cwd = path;
        outcome = result('');
      }
    } else if (command === 'get-childitem' || command === 'dir' || command === 'ls') {
      const target = args.find(function (a) { return !a.startsWith('-') && !a.startsWith('/'); });
      const path = target ? resolve(target) : cwd;
      outcome = listDir(path);
      if (outcome.error) outcome = failure(outcome.error);
    } else if (command === 'get-content' || command === 'type' || command === 'cat') {
      if (!args[0]) {
        outcome = failure('缺少文件参数');
      } else {
        outcome = readFile(resolve(args[0]));
        if (outcome.error) outcome = failure(outcome.error);
        if (!outcome.error && outcome.output.includes('space path works')) readReadme = true;
      }
    } else if (command === 'echo') {
      outcome = result(args.join(' '));
    } else if (command === 'mkdir' || command === 'new-item') {
      let target = args.filter(function (a) {
        return !a.startsWith('-') && a.toLowerCase() !== 'directory';
      });
      const name = target[0];
      if (!name) {
        outcome = failure('缺少目录名');
      } else {
        const path = resolve(name);
        if (files.has(path)) {
          outcome = failure('目录已存在: ' + displayPath(path, shell));
        } else {
          files.set(path, { type: 'dir' });
          outcome = result('');
        }
      }
    } else if (command === 'clear' || command === 'cls' || command === 'clear-host') {
      outcome = result('');
    } else if (command === 'help') {
      outcome = result('教学模拟支持:pwd/Get-Location、ls/Get-ChildItem、cat/Get-Content、cd/Set-Location、echo(可 > / >>)、mkdir/New-Item、退出码变量。管道、进程、删除不在模拟范围。');
    } else {
      outcome = failure('找不到命令: ' + tokens[0]);
    }

    if (outcome.error) {
      let errorCommand = command;
      if (outcome.error.indexOf('找不到命令') === 0) errorCommand = tokens[0].toLowerCase();
      return makeOutcome(outcome.error, true, errorCommand);
    }

    if (split.target) {
      const target = resolve(split.target);
      const written = writeFile(target, outcome.output, split.append);
      if (written.error) return makeOutcome(written.error, true, command);
      redirected = true;
      return makeOutcome('', false, command);
    }

    return makeOutcome(outcome.output, false, command);
  }

  resetFiles();

  return {
    setShell: setShell,
    reset: reset,
    exec: exec,
    prompt: function () { return promptFor(shell, cwd); },
    displayCwd: function () { return displayPath(cwd, shell); },
    getState: function () {
      return {
        shell: shell,
        cwd: cwd,
        displayCwd: displayPath(cwd, shell),
        exitCode: exitCode,
        everError: everError,
        lastOutput: lastOutput,
        history: history.slice(),
        files: Object.fromEntries(Array.from(files.entries()).map(function (pair) {
          return [pair[0], pair[1].type === 'file' ? pair[1].content : '<dir>'];
        })),
      };
    },
    checkTasks: function () {
      return [
        { id: 'enter-space-dir', label: '进入 "My Notes"(带空格)目录', done: cwd === '/home/learner/My Notes' },
        { id: 'read-readme', label: '读取 My Notes 里的 readme.txt', done: readReadme },
        { id: 'redirect-line', label: '用重定向把一行写入 out.txt', done: redirected },
        { id: 'error-code', label: '运行一个不存在的命令,并查看退出码', done: everError },
      ];
    },
  };
}
