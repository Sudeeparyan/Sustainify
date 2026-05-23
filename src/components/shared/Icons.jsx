// All SVG icons used across the app
const mk = (d, extra = {}) => (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
    strokeLinecap="round" strokeLinejoin="round" {...extra} {...props}>
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const Ic = {
  leaf:     mk(["M12 2a10 10 0 0 1 10 10","M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10","M12 12c0-5.52 4.48-10 10-10"]),
  bolt:     mk("M13 2L3 14h9l-1 8 10-12h-9l1-8z"),
  thermo:   mk(["M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"]),
  shield:   mk("M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"),
  sun:      mk(["M12 1v2","M12 21v2","M4.22 4.22l1.42 1.42","M18.36 18.36l1.42 1.42","M1 12h2","M21 12h2","M4.22 19.78l1.42-1.42","M18.36 5.64l1.42-1.42","M12 7a5 5 0 1 0 0 10A5 5 0 0 0 12 7z"]),
  cube:     mk(["M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z","M3.27 6.96L12 12.01l8.73-5.05","M12 22.08V12"]),
  droplet:  mk("M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"),
  search:   mk(["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z","M21 21l-4.35-4.35"]),
  arrow:    mk("M5 12h14M12 5l7 7-7 7"),
  arrowDown:mk("M12 5v14M5 12l7 7 7-7"),
  check:    mk("M20 6L9 17l-5-5"),
  close:    mk(["M18 6L6 18","M6 6l12 12"]),
  mic:      mk(["M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z","M19 10v2a7 7 0 0 1-14 0v-2","M12 19v4","M8 23h8"]),
  clock:    mk(["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z","M12 6v6l4 2"]),
  euro:     mk(["M4 9h13","M4 15h13","M19.5 5.5A7.5 7.5 0 0 0 5 12a7.5 7.5 0 0 0 14.5 6.5"]),
  spark:    mk("M13 2L3 14h9l-1 8 10-12h-9l1-8z"),
  download: mk(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"]),
  battery:  mk(["M17 7H7a4 4 0 0 0-4 4v2a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-2a4 4 0 0 0-4-4z","M22 11v2"]),
  store:    mk(["M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z","M3 6h18","M16 10a4 4 0 0 1-8 0"]),
  star:     mk("M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"),
};
Ic.map = Ic.search;

export default Ic;
