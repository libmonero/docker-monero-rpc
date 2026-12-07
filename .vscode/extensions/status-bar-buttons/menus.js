// The buttons "Build", "Tests", "Lint" and "Release", whose menus run one of their tasks of .vscode/tasks.json, and the popups of
// them: when one ends, one for each of the first problems that its problem matcher found, with a button that opens it, and one for the
// others.

const vscode = require('vscode');
const { createButton } = require('./button');
const running = require('./running');

// "source" is the one of the problem matcher of a task, which tells its problems from the others. A task with "passed" says when it
// succeeds
const MENUS = [
    {
        name: 'Build',
        icon: 'gear',
        tooltip: 'build the images',
        placeholder: 'What to build',
        command: 'dockerMoneroRpc.build',
        priority: 50.4,
        // their popups are the ones of builds.js
        quiet: true,
        items: [
            { task: 'build: images', name: 'All', icon: 'layers', description: 'the three images' },
            { task: 'build: daemon', name: 'Daemon', icon: 'server', description: 'monero-daemon-rpc' },
            { task: 'build: wallet-rpc', name: 'Wallet RPC', icon: 'key', description: 'monero-wallet-rpc' },
            { task: 'build: wallet-light', name: 'Wallet Light', icon: 'zap', description: 'monero-wallet-light' },
        ],
    },
    {
        name: 'Tests',
        icon: 'beaker',
        tooltip: 'test the images',
        placeholder: 'What to test',
        command: 'dockerMoneroRpc.tests',
        priority: 50.3,
        items: [
            { task: 'tests: images', name: 'Images', icon: 'package', description: 'each image alone', source: 'pytest', passed: true },
            {
                task: 'tests: stack', name: 'Stack', icon: 'server', description: 'a node, a wallet and a light wallet server',
                source: 'pytest', passed: true,
            },
            {
                task: 'tests: functional', name: 'Functional', icon: 'run-all', description: 'the functional tests of monero-project',
                passed: true,
            },
        ],
    },
    {
        name: 'Lint',
        icon: 'checklist',
        tooltip: 'check the scripts, the Dockerfile, the workflows, the tests or the spelling',
        placeholder: 'What to check',
        command: 'dockerMoneroRpc.lint',
        priority: 50.1,
        items: [
            { task: 'lint: shell', name: 'Shell', icon: 'terminal', description: 'shellcheck on bin/ and docker/', source: 'lint-shell' },
            { task: 'lint: dockerfile', name: 'Dockerfile', icon: 'file-code', description: 'hadolint', source: 'lint-dockerfile' },
            { task: 'lint: workflows', name: 'Workflows', icon: 'github-action', description: 'actionlint', source: 'lint-workflows' },
            { task: 'lint: python', name: 'Python', icon: 'symbol-class', description: 'ruff on tests/', source: 'lint-python' },
            { task: 'lint: spelling', name: 'Spelling', icon: 'whole-word', description: 'codespell and cspell on the files of git', source: 'lint-spelling' },
        ],
    },
    {
        name: 'Release',
        icon: 'rocket',
        tooltip: 'prepare a release',
        placeholder: 'What to do for a release',
        command: 'dockerMoneroRpc.release',
        priority: 50.05,
        items: [
            { task: 'release: update monero', name: 'Update Monero', icon: 'arrow-up', description: 'to a monero-cpp release' },
            { task: 'release: scan', name: 'Scan', icon: 'shield', description: 'trivy on the master images', passed: true },
            { task: 'release: ci status', name: 'CI Status', icon: 'pulse', description: 'the runs of main on libmonero' },
            { task: 'release: next tag', name: 'Next Tag', icon: 'tag', description: 'print the tag of the next release' },
        ],
    },
];
// the popups of single problems, VS Code hides the ones that are too many
const MAX_POPUPS = 3;
// the problems of the matcher reach the extensions a moment after the end of the task
const WAIT_MS = 1000;

// errors and warnings, the notes stay in Problems
function findProblems(source) {
    return vscode.languages.getDiagnostics().flatMap(([uri, diagnostics]) => diagnostics
        .filter(diagnostic => source && diagnostic.source === source && diagnostic.severity <= vscode.DiagnosticSeverity.Warning)
        .map(diagnostic => ({ uri, diagnostic })));
}

function popup(isError, message, button, action) {
    const show = isError ? vscode.window.showErrorMessage : vscode.window.showWarningMessage;
    show(message, button).then(choice => {
        if (choice === button) {
            action();
        }
    });
}

const isError = problem => problem.diagnostic.severity === vscode.DiagnosticSeverity.Error;

function report(menu, { name, source, passed }, exitCode) {
    const title = `${menu.name} ${name}`;
    // errors first. A check that passes has none: the ones that are there are old
    const problems = findProblems(source)
        .filter(problem => exitCode !== 0 || !isError(problem))
        .sort((a, b) => a.diagnostic.severity - b.diagnostic.severity);
    if (problems.length === 0) {
        // no exit code: the task was stopped. Another one than 0 without problems: the check did not run, as without docker
        if (exitCode === 0 && passed) {
            vscode.window.showInformationMessage(`${title} passed`);
        } else if (exitCode !== undefined && exitCode !== 0) {
            popup(true, `${title} failed with exit code ${exitCode}`, 'Show Terminal',
                () => vscode.commands.executeCommand('workbench.action.terminal.focus'));
        }
        return;
    }
    for (const problem of problems.slice(0, MAX_POPUPS)) {
        const { uri, diagnostic } = problem;
        const where = `${vscode.workspace.asRelativePath(uri)}:${diagnostic.range.start.line + 1}`;
        popup(isError(problem), `${title}: ${diagnostic.message} (${where})`, 'Open',
            () => vscode.window.showTextDocument(uri, { selection: diagnostic.range }));
    }
    const others = problems.slice(MAX_POPUPS);
    if (others.length > 0) {
        popup(others.some(isError), `${title}: ${others.length} more, ${problems.length} in all`, 'Show Problems',
            () => vscode.commands.executeCommand('workbench.actions.view.problems'));
    }
}

const runTask = task => vscode.commands.executeCommand('workbench.action.tasks.runTask', task);

const tasksOf = menu => menu.items.map(item => item.task);

async function choose(menu) {
    const choices = menu.items.map(item => ({ label: `$(${item.icon}) ${item.name}`, description: item.description, task: item.task }));
    const choice = await vscode.window.showQuickPick(choices, { placeHolder: menu.placeholder });
    if (!choice) {
        return;
    }
    // a task may have started while the menu was open
    const blocker = running.blocker(tasksOf(menu));
    if (blocker) {
        vscode.window.showWarningMessage(`${menu.name} waits for "${blocker}" to end`);
        return;
    }
    runTask(choice.task);
}

function createMenu(context, menu) {
    const show = createButton(context, menu.priority, menu.name);
    const render = () => {
        const busy = menu.items.find(item => running.isRunning(item.task));
        show({
            text: busy ? `$(sync~spin) ${menu.name} ${busy.name}` : `$(${menu.icon}) ${menu.name}`,
            tooltip: busy ? busy.description : menu.tooltip,
            // while one runs, as the other buttons: VS Code asks whether to stop it
            command: busy ? { title: menu.name, command: 'workbench.action.tasks.runTask', arguments: [busy.task] } : menu.command,
            waitsFor: busy ? undefined : running.blocker(tasksOf(menu)),
        });
    };
    running.onChange(render);
    context.subscriptions.push(vscode.commands.registerCommand(menu.command, () => choose(menu)));
    render();
}

function activate(context) {
    MENUS.forEach(menu => createMenu(context, menu));
    // one for each task, as two of them can run from "Run Task"
    const timers = new Map();
    context.subscriptions.push(
        vscode.tasks.onDidEndTaskProcess(event => {
            for (const menu of MENUS.filter(menu => !menu.quiet)) {
                const item = menu.items.find(item => item.task === event.execution.task.name);
                if (item) {
                    clearTimeout(timers.get(item.task));
                    timers.set(item.task, setTimeout(report, WAIT_MS, menu, item, event.exitCode));
                }
            }
        }),
        { dispose: () => timers.forEach(clearTimeout) },
    );
}

module.exports = { activate, MENUS };
