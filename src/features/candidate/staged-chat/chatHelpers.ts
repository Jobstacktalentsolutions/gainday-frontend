/** Up to two initials from a display name: "Priya Shah" -> "PS", "Sam" -> "S". */
export function initialsOf(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
}

/** Enter sends. Shift+Enter adds a new line, and Enter during IME composition is left to the input method. */
export function isSendShortcut(event: { key: string; shiftKey: boolean; nativeEvent: { isComposing: boolean } }): boolean {
    return event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
}
