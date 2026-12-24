// Small line icons for the interface and pixel illustrations for the drills.
const paths = {
  game: '<path d="M7 5h10c3 0 4 4.5 5 10 .8 4.7-2.9 5.5-5.4 2.3L15.5 16h-7l-1.1 1.3C5 20.5 1.2 19.7 2 15 3 9.5 4 5 7 5Z"/><path d="M6 10.5h4M8 8.5v4M15 11.5h.1M18 9h.1"/>',
  chart: '<path d="M4 20v-6h3v6zM10.5 20V4h3v16zM17 20V9h3v11z"/>',
  history: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 6M12 7v5l3.5 2"/>',
  book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
  gear: '<path d="m10 2-.6 2.3-2.7 1.5L4.4 5 2 9l1.8 1.7v2.7L2 15l2.4 4 2.3-.8 2.7 1.5L10 22h4l.6-2.3 2.7-1.5 2.3.8 2.4-4-1.8-1.6v-2.7L22 9l-2.4-4-2.3.8-2.7-1.5L14 2z"/><circle cx="12" cy="12" r="3.3"/>',
  on: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q3.5 4 0 8m3-11q6 7 0 14"/>',
  off: '<path d="M3 9h4l5-5v16l-5-5H3zM17 9l5 6m-5 0 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.3 2"/>',
  trophy: '<path d="M7 3h10v6a5 5 0 0 1-10 0ZM7 5H2q0 7 6 7m9-7h5q0 7-6 7M12 14v4m-5 3h10M9 21q0-3 3-3t3 3"/>',
  star: '<path fill="currentColor" d="m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z"/>',
  play: '<path fill="currentColor" d="M5 4a1 1 0 0 1 1.7-.9l13.4 8q1.5.9 0 1.8l-13.4 8A1 1 0 0 1 5 20Z"/>',
  enter: '<path d="M20 5v10H4m6-6-6 6 6 6"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.2 2.7Q12 12 12 14m0 3h.01"/>',
  check: '<path d="m5 12 5 5 9-10" stroke-width="3"/>',
  tune: '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  skip: '<path d="m4 5 11 7-11 7zM19 5v14"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  link: '<path d="M5 19 18 6M6 6h12v12"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',
  retry: '<path d="M3 4v6h6M3 10a9 9 0 1 1 .5 6"/>',
  flag: '<path d="M5 21V4c4-3 9 3 15 0v10c-6 3-11-3-15 0"/>',
  list: '<path d="M4 5h.5M4 12h.5M4 19h.5M9 5h11M9 12h11M9 19h11"/>',
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" class="icon">' + paths[name] + '</svg>';
}

const sprites = {
  sprint: ['#ff9238 #ffd253 #fff7ad', [
    '........aabbb...', '.......abbbba...', '......acbbba....', '.....acbbba.....',
    '....acbbba......', '...acbbba.......', '..acbbbbbbbbbbb.', '.acccccbbbbbbba.',
    '.aaaaaabbbbbba..', '......abbbbba...', '.....abbbbba....', '.....abbbba.....',
    '....abbba.......', '...abba.........', '...ba...........', '..a.............'
  ]],
  optiver: ['#7150cc #ab82ff #dfc9ff #362862 #faf4ff', [
    '......cccc......','......babb......','...a...aa..cc...','..bbbbcccccbb...',
    '...bcbbaabbbb...','..bcbddddddabb..','.bcbdddeedddabb.','.bbddddedddddba.',
    '.bbddddedddddba.','.bbddddebbdddba.','.bbddddddbbddba.','.abddddddddddba.',
    '..abddddddddba..','...abbbbbbbba...','....aabbbbaa....','......aaaa......'
  ]],
  flow: ['#348be6 #59caff #b0efff #2464bc #dcfaff', [
    '................','................','......cccccccc..','.....cebbbbbbbc.','....cebaaaabbbc.',
    '...cebaaccaaaaa.','..cebaaccccccc..','.cebaacebbbbbbb.','.cbaacebaaaaaaa.',
    '.cbaacebaacccc..','.cbacebaacebbbb.','.cbacebaacbaaaa.','.abbbbaacbbaddd.',
    '..aaaaaaaaadd...','................','................'
  ]],
  sequence: ['#359e82 #53e1b0 #a5ffdb #256855', [
    '............ccc.','............bba.','............bba.','........ccc.bba.',
    '........bba.bba.','........bba.bba.','........bba.bba.','....ccc.bba.bba.',
    '....bba.bba.bba.','....bba.bba.bba.','....bba.bba.bba.','ccc.bba.bba.bba.',
    'bba.bba.bba.bba.','bba.bba.bba.bba.','aaa.aaa.aaa.aaa.','................'
  ]],
  estimate: ['#ce446d #ff708a #ffd3c6 #fff7e3 #ffb646', [
    '..............e.','.....bbbb....eee','...bbccccbb.eee.','..bcddddddbeee..',
    '.bcddbbbbbeeeb..','.bdbbdddeeeedb..','abcdbddeeeddcba.','abcdbbeeebbdcba.',
    'abcdbdbaabbdcba.','abcdbddbbdbdcba.','.abdbbddbbbdba..','.abcdbbbbddcba..',
    '..abccddddcba...','...abbcccbba....','.....aaaaa......','................'
  ]],
  odds: ['#c77739 #ffae66 #ffda9c #844732 #ffe6c4', [
    '.......cc.......','.....cceecc.....','...cceeeeeecc...','.cceeeddddeeecc.',
    '.bceeeeeeeeeeca.','.bbccceeeeccaaa.','.bbbbcccccaaaad.','.bbddbbbaaaadad.',
    '.bbddbbbaadaaad.','.bbbbbdbaddaaad.','.bbddbbbaddadad.','.bbddbbbaaaadad.',
    '.abbbbbbadadaad.','...aabbbadaad...','.....aabad......','.......ad.......'
  ]]
};
function sprite(name) {
  const [palette, rows] = sprites[name];
  const content = palette.split(' ').map((color, i) => {
    let d = '';
    rows.forEach((line, y) => [...line].forEach((letter, x) => {
      if (letter.charCodeAt(0) === i + 97) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    }));
    return '<path fill="' + color + '" d="' + d + '"/>';
  }).join('');
  return '<svg class="pixel" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' + content + '</svg>';
}
