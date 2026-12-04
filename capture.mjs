import {execFile} from 'node:child_process';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runRoom} from './workflow.mjs';

const task = process.argv.slice(2).join(' ');
if (!task.trim()) {
  console.error('Usage: npm run capture -- "A non-sensitive task"');
  process.exit(2);
}
const cwd = await mkdtemp(join(tmpdir(), 'crewchat-'));
function exec(agent, args) {
  return new Promise((resolve, reject) => {
    const child = execFile(agent, args, {cwd, timeout:90000, maxBuffer:1024*1024}, (error, stdout) => {
      if (error) reject(new Error(error.killed ? `${agent} timed out.` : `${agent} exited without completing the response.`, {cause:error}));
      else resolve(stdout);
    });
    child.stdin.end();
  });
}
try {
  const room = await runRoom(task, async (agent, prompt) => {
    const args = agent === 'codex'
      ? ['exec','--skip-git-repo-check','--sandbox','read-only',prompt]
      : ['--approval-mode','plan','--output-format','json','--prompt',prompt];
    const stdout = await exec(agent, args);
    return agent === 'codex' ? stdout : JSON.parse(stdout).response;
  }, event => console.log(`${event.agent}: ${event.role} finished`));
  await writeFile('room.json', JSON.stringify({...room, kind:'live capture'}, null, 2) + '\n');
  console.log('Saved room.json. Review its contents before sharing.');
} finally {
  await rm(cwd, {recursive:true, force:true});
}
