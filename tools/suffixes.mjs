// Turns the Public Suffix List into suffixes.js. Run: node tools/suffixes.mjs public_suffix_list.dat
// The list comes from https://publicsuffix.org/list/public_suffix_list.dat
import { readFileSync, writeFileSync } from 'node:fs';
import { domainToASCII } from 'node:url';

const rules = readFileSync(process.argv[2], 'utf8').split('\n')
  .map((line) => line.trim().split(/\s/)[0])
  .filter((line) => line && !line.startsWith('//'))
  .map((rule) => {
    const mark = rule.startsWith('!') ? '!' : rule.startsWith('*.') ? '*.' : '';
    const ascii = domainToASCII(rule.slice(mark.length));
    if (!ascii) throw new Error('Unreadable rule: ' + rule);
    return mark + ascii;
  })
  // One-part endings such as "com" are the default, so they need no entry.
  .filter((rule) => rule.includes('.') || rule.startsWith('!'));

writeFileSync(new URL('../suffixes.js', import.meta.url),
  `// Endings under which different people own the names, such as co.uk, nic.in and workers.dev.
// Made by tools/suffixes.mjs from the Public Suffix List (https://publicsuffix.org), whose data is
// under the Mozilla Public License 2.0 (https://mozilla.org/MPL/2.0/).
export default ${JSON.stringify([...new Set(rules)].join(' '))};
`);
console.log(rules.length + ' endings');
