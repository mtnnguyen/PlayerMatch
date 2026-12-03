import {
  useEffect,
  useRef,
} from "react";

import { X } from "lucide-react";

const sections = [
  {
    title: "The similarity score",
    paragraphs: [
      "Each player is described by ten per-game stats: points, rebounds, assists, steals, blocks, field goal, three-point and free-throw percentage, usage rate and true shooting. Each stat is turned into a z-score against the eligible player pool, so stats with big raw numbers, like points, do not drown out small ones, like blocks.",
      "The profile (Balanced, Scoring, Playmaking, Defense or Custom) sets a weight for each stat. Two players are then compared with cosine similarity on the weighted z-scores, and the positive part is shown on a 0 to 100 scale.",
      "Per game, per 36 and per 100 change the counting stats before everything is recalculated. Match stability on the Analysis page shows the score under all three, so you can see whether minutes and pace change the answer.",
    ],
  },
  {
    title: "Visuals and history",
    paragraphs: [
      "The Visuals charts use the same z-scores as the score: 0 is the pool average and 1 is one standard deviation above it. The style map uses PCA only to draw the ten stats in two dimensions. Archetypes come from K-means clustering on all ten weighted stats, and the group names are generated from each group's strongest traits, so they describe this data rather than official positions.",
      "Trends recalculates everything inside each season against that season's player pool. A change in a player's numbers or group can come from development, role, minutes, health or teammates; the app does not say which.",
      "All written summaries are built from the numbers on screen with fixed rules.",
    ],
  },
  {
    title: "The forecast",
    paragraphs: [
      "Outlook predicts next-season points, rebounds, assists, true shooting and usage rate from current production, age, playing time and recent changes. Training examples never use information from the season being predicted.",
      "Persistence (next season equals this season), Ridge regression and gradient boosting are compared with expanding-window validation. If a simpler model is within 2% of the best, the simpler one is chosen. The latest season is held out for a final test. The error band comes from past absolute errors and is not a per-player confidence interval.",
    ],
  },
];

export default function MethodologyModal({
  open,
  onClose,
}) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    const background = Array.from(dialog.parentElement.parentElement.children)
      .filter((element) => !element.contains(dialog));
    const previousInert = background.map((element) => element.hasAttribute("inert"));
    background.forEach((element) => element.setAttribute("inert", ""));
    closeRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(dialog.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      background.forEach((element, index) => {
        if (!previousInert[index]) element.removeAttribute("inert");
      });
      if (opener?.isConnected) opener.focus();
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={onClose}
    >
      <div
        ref={dialogRef}
        className="method-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="methodology-title"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <div className="modal-header">
          <h2 id="methodology-title">
            How PlayerMatch works
          </h2>

          <button
            type="button"
            ref={closeRef}
            onClick={onClose}
            aria-label="Close methodology"
          >
            <X
              size={20}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="method-body">
          {sections.map((section) => (
            <section key={section.title}>
              <h3>{section.title}</h3>
              {section.paragraphs.map((text) => (
                <p key={text.slice(0, 24)}>{text}</p>
              ))}
            </section>
          ))}
        </div>

        <div className="method-warning">
          The score compares box-score profiles. It does not measure
          total value, most of defense, contract value, lineup fit or
          playoff performance.
        </div>
      </div>
    </div>
  );
}
