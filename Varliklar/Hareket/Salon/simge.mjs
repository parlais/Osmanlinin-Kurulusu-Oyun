const paths = {
 info:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M11 11h1v5m-1.3 0h2.6M12 7.9V8',
 group:'M1.8 20v-1.5c0-3.2 2.4-5 6.7-5s6.7 1.8 6.7 5V20M8.5 10a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7m7-7a3.5 3.5 0 0 1 0 7m2.1 3.6c3.1.6 4.6 2.1 4.6 5V20',
 signal:'M3 11v2m4-6v10m5-14v18m5-13v8m4-6v4',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 bones:'M12 6a2 2 0 1 1 0-4 2 2 0 1 1 0 4m0 0v9M5 9h14M5 9l-2 5m16-5 2 5m-9 1-5 6m5-6 5 6M4 8h2v2H4ZM18 8h2v2h-2ZM11 14h2v2h-2Z',
 download:'M12 3v12M6.5 10 12 15.5 17.5 10M4 15v5h16v-5',
 expand:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
 face:'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M8 10a4 4 0 0 1 8 0c0 3-1.9 5-4 5s-4-2-4-5M6 18q6-5 12 0',
 shrink:'M8 4v5H3m18 0h-5V4M3 15h5v5m8 0v-5h5',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 center:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-8-10v4m0 12v4M2 12h4m12 0h4M10.5 12h3',
 x:'M6 6l12 12M18 6 6 18',
 start:'M5 5v14M19 5v14L8 12Z',
 play:'M6.5 4.5 19.6 12 6.5 19.5Z',
 pause:'M6 4.5h4v15H6ZM14 4.5h4v15h-4Z',
 loop:'M20 11V9a3 3 0 0 0-3-3H6l3-3M6 6l3 3m-5 4v2a3 3 0 0 0 3 3h11l-3-3m3 3-3 3',
 chev:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6',
 idle:'M12 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4M7 14V9a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v5M10 12v9m4-9v9',
 walk:'M14 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4M5 12l3-3 5-1 3 4h4m-7-4-2 6 5 3 1 4m-6-7-3 6H4',
 run:'M17.5 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4M4 9l5-3 5 2 2 4 5-2m-7-2-5 6 6 2-2 5M9 14l-3 3-4-3',
 look_around:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12m13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
};

export function icon(name) {
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('viewBox','0 0 24 24');
 const path=document.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d',Object.hasOwn(paths,name) ? paths[name] : paths.signal);
 svg.append(path);
 return svg;
}

export function hydrate() {
 document.querySelectorAll('i[data-icon]').forEach(node => node.replaceWith(icon(node.dataset.icon)));
}
