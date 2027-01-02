import {execFileSync} from 'node:child_process'
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
if(git('rev-parse','--is-shallow-repository')!=='false')throw Error('Full checkout required')
const token='-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{80,}|(AKIA|ASIA)[A-Z0-9]{16}|npm_[A-Za-z0-9]{36}|xox[baprs]-[A-Za-z0-9-]{20,}|sk_live_[A-Za-z0-9]{20,}'
const hits=git('log','--all','--no-ext-diff','--no-textconv','--format=%H','-G'+token,'--')
if(hits)throw Error('Possible sensitive material in history. Review privately. Commit '+hits.split('\n')[0])
console.log('History pattern check passed')
