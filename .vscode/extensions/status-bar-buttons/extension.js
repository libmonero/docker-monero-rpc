// The buttons of the status bar of the tasks of .vscode/tasks.json, which wait for each other and change with the state of what their
// task starts, the menus of the tests and of the lint, and the popups of the end of the tasks.

const builds = require('./builds');
const docker = require('./docker');
const menus = require('./menus');
const running = require('./running');
const tasks = require('./tasks');

function activate(context) {
    // first: the buttons ask it what runs
    running.activate(context);
    tasks.activate(context);
    menus.activate(context);
    docker.activate(context);
    builds.activate(context);
}

module.exports = { activate };
