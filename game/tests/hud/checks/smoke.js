await lab.show('core');
await sleep(500);
await shot('smoke-core.png');
return { states: lab.states.length, choices: lab.choiceIds, conflicts: lab.conflicts().filter(c => c.kind === 'conflict').length, writes: lab.domWrites() };
