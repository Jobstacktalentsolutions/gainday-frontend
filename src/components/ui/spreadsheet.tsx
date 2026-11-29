/** Height of the column-letter row, so the sticky header row can sit directly beneath it. */
const LETTER_ROW_HEIGHT_PX = 26;

export const SHEET_WRAPPER = "max-h-[50dvh] w-full overflow-auto rounded-lg border border-neutral-300 bg-white shadow-sm";
export const SHEET_TABLE = "w-full border-separate border-spacing-0 text-left text-[13px]";
/** Sticky header cells sit directly beneath the letter row. */
export const SHEET_HEAD_STYLE = { top: LETTER_ROW_HEIGHT_PX };
export const SHEET_HEAD_CELL = "sticky z-10 border-b border-r border-neutral-300 bg-neutral-50 px-3 py-1.5 text-left font-semibold text-neutral-800";
export const SHEET_CELL = "border-b border-r border-neutral-200 px-3 py-1.5 text-neutral-950 last:border-r-0 even:bg-neutral-50/60";

/** Spreadsheet-style column letters (A, B, ... Z, AA) for a header row. */
export function columnLetter(index: number): string {
    let letter = "";
    let rest = index;
    do {
        letter = String.fromCharCode(65 + (rest % 26)) + letter;
        rest = Math.floor(rest / 26) - 1;
    } while (rest >= 0);
    return letter;
}

/** The grey row of column letters that sits above a sheet's header row. */
export const SheetLetterRow = ({ count }: { count: number }) => (
    <tr aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
            <th
                key={index}
                style={{ top: 0, height: LETTER_ROW_HEIGHT_PX }}
                className="sticky z-20 border-b border-r border-neutral-300 bg-neutral-100 px-2 text-center text-[11px] font-medium text-neutral-500 last:border-r-0"
            >
                {columnLetter(index)}
            </th>
        ))}
    </tr>
);
