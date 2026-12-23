// Íconos simples (líneas). Todos reciben className para el tamaño y el color.
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

const make = (paths) =>
  function Icon({ className = 'h-6 w-6' }) {
    return (
      <svg {...base} className={className}>
        {paths}
      </svg>
    );
  };

export const HomeIcon = make(<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />);
export const DumbbellIcon = make(<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12" />);
export const MedalIcon = make(<><circle cx="12" cy="15" r="6" /><path d="M8.5 3l3.5 6 3.5-6" /></>);
export const FlagIcon = make(<path d="M5 21V4M5 4h12l-2 4 2 4H5" />);
export const UsersIcon = make(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 20a6.5 6.5 0 00-3-5.4" /></>);
export const MenuIcon = make(<path d="M4 7h16M4 12h16M4 17h16" />);
export const SearchIcon = make(<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>);
export const CloseIcon = make(<path d="M6 6l12 12M18 6L6 18" />);
export const ShareIcon = make(<><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></>);
export const ListIcon = make(<path d="M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01" />);
export const FlameIcon = make(<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />);
