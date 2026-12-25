const paths = {
  folder: "M2 5h7l2 2h11v13H2z M2 9h20",
  file: "M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6 M9 16h6",
  next: "M3 12h18 M14 5l7 7-7 7",
  previous: "M21 12H3 M10 5l-7 7 7 7",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  menu: "M3 6h18 M3 12h18 M3 18h18",
  close: "M5 5l14 14 M19 5L5 19",
  down: "M5 9l7 7 7-7",
  right: "M9 5l7 7-7 7",
};

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="1.15em"
      height="1.15em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
    >
      <path d={paths[name]} />
    </svg>
  );
}
