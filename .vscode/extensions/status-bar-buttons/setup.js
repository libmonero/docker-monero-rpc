// The button "Setup", which warns while bin/setup.sh --check finds something missing: the submodules or the environment of the tests.
// It runs the task of .vscode/tasks.json that installs them.

const childProcess = require('child_process');
const vscode = require('vscode');
const { createButton } = require('./button');
const running = require('./running');

const TASK = 'setup: environment';
// between two checks, while the window has the focus, as for the changes of branch made from a terminal
const CHECK_MS = 30000;
// a check that does not answer is given up
const TIMEOUT_MS = 20000;

function activate(context) {
    const cwd = vscode.workspace.workspaceFolders[0].uri.fsPath;
    // the leftmost
    const show = createButton(context, 50.5, 'Setup');
    const command = { title: 'Setup', command: 'workbench.action.tasks.runTask', arguments: [TASK] };
    // what the last check found missing
    let missing = '';
    let pending = false;
    let disposed = false;

    function render() {
        const busy = running.isRunning(TASK);
        show({
            text: `$(${busy ? 'sync~spin' : missing ? 'warning' : 'tools'}) Setup`,
            tooltip: busy ? 'setting up the environment' : missing ? `${missing}. Click to set up the environment` : 'the environment is ready',
            command,
            waitsFor: busy ? undefined : running.blocker([TASK]),
        });
    }

    function check(done) {
        pending = true;
        childProcess.execFile('./bin/setup.sh', ['--check'], { cwd, timeout: TIMEOUT_MS }, (error, stdout) => {
            pending = false;
            if (disposed) {
                return;
            }
            missing = error ? stdout.trim().split('\n').join(', ') || error.message : '';
            render();
            if (done) {
                done();
            }
        });
    }

    // the interpreter and Pylance find the new environment after a reload
    function ready() {
        if (!missing) {
            vscode.window.showInformationMessage('The environment is ready', 'Reload Window').then(choice => {
                if (choice === 'Reload Window') {
                    vscode.commands.executeCommand('workbench.action.reloadWindow');
                }
            });
        }
    }

    const timer = setInterval(() => {
        if (vscode.window.state.focused && !pending) {
            check();
        }
    }, CHECK_MS);

    running.onChange(render);
    context.subscriptions.push(
        vscode.tasks.onDidEndTaskProcess(event => {
            if (event.execution.task.name !== TASK) {
                check();
            } else if (event.exitCode === 0) {
                // the reload is only of use when there was something to install
                check(missing ? ready : undefined);
            } else {
                check();
                // no exit code: the task was stopped
                if (event.exitCode !== undefined) {
                    vscode.window.showErrorMessage(`${TASK} failed, the terminal says why`);
                }
            }
        }),
        vscode.window.onDidChangeWindowState(state => {
            if (state.focused && !pending) {
                check();
            }
        }),
        {
            dispose() {
                disposed = true;
                clearInterval(timer);
            },
        },
    );

    render();
    check();
}

module.exports = { activate };
