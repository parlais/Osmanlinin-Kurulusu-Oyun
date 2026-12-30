const paths={
 relief:'M2 18 9 5l4.5 8L17 8l5 10H2zM6 11l3 1 2-2M1 21h22',
 ruler:'M2 15 15 2 22 9 9 22Z M5 12l4 4 M8 9l2 2 M11 6l4 4 M14 3l2 2',
 city:'M2 21h20 M4 21V9h4v12 M16 21V9h4v12 M3 9l3-6 3 6H3Z M15 9l3-6 3 6h-6Z M8 13h8 M11 21v-4a1 1 0 0 1 2 0v4 M9 9h6',
 cube:'M12 2 2.7 7.1v10L12 22l9.3-4.9v-10zM3 7l9 5 9-5M12 12v10',
 art:'M4 4h16v16H4zM4 17l5-6 3.5 4 2.5-2 5 4M15.2 8.5a1.3 1.3 0 1 1 0 .01',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.8 2.4Q12 12.5 12 14M12 17v.2',
 plan:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2ZM9 3v15M15 6v15',
 arrow:'M5 12h14M13 6l6 6-6 6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 close:'M5 5l14 14M19 5 5 19',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7.5v.3',
 expand:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 21 21',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 eye:'M2 12C7 3 17 3 22 12 17 21 7 21 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 night:'M19.9 15.7A8.8 8.8 0 0 1 8.3 4.1a9 9 0 1 0 11.6 11.6ZM16 3v6M13 6h6M21 8v3M19.5 9.5h3',
 dawn:'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 8V2M9 5l3-3 3 3M4 10 2.5 8.5M20 10l1.5-1.5',
 sunset:'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 2v6M9 5l3 3 3-3M4 10 2.5 8.5M20 10l1.5-1.5',
 day:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',rotate:'M19.2 7.7a8.5 8.5 0 1 0 .3 8.5M20 3v6h-6',
 top:'M2 13l10-6 10 6-10 6ZM12 2v5M9 4l3 3 3-3M12 19v3',
 target:'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 2v6M12 16v6M2 12h6M16 12h6',
 home:'M4 9V3h6M14 3h6v6M20 15v6h-6M10 21H4v-6M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
};
export function icon(id){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'}
