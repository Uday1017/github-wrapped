// Colours follow GitHub Linguist so languages look familiar.
const COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Shell: '#89e051',
  'Jupyter Notebook': '#DA5B0B',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Lua: '#000080',
  R: '#198CE7',
  Scala: '#c22d40',
  Elixir: '#6e4a7e',
  Haskell: '#5e5086',
  'Objective-C': '#438eff',
  Perl: '#0298c3',
  Zig: '#ec915c',
  Nix: '#7e7eff',
  Dockerfile: '#384d54',
  MDX: '#fcb32c',
  Astro: '#ff5a03',
  Solidity: '#AA6746',
  Clojure: '#db5855',
  'Vim Script': '#199f4b',
  PowerShell: '#012456',
  Julia: '#a270ba',
  OCaml: '#ef7a08',
  Markdown: '#083fa1',
}

const FALLBACK = ['#9D4DFF', '#2E7BFF', '#FF7AC6', '#5EE6C9', '#FFB347', '#C49BFF']

export function languageColor(name) {
  if (COLORS[name]) return COLORS[name]
  let h = 0
  for (const ch of name || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return FALLBACK[h % FALLBACK.length]
}
