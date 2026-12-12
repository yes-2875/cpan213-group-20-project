// Helpers for the packing checklist.

export const PACKING_CATEGORIES = ["Essentials", "Clothing", "Food & Drinks"];
export const MAX_ITEM_NAME_LENGTH = 40;

// Checks a new packing item before it is saved to Firestore.
// Returns an error message, or an empty string when the item is valid.
export function validatePackingItem(name, category, existingItems = []) {
    const trimmedName = (name || "").trim();

    if (!trimmedName) {
        return "Please enter an item name.";
    }
    if (trimmedName.length > MAX_ITEM_NAME_LENGTH) {
        return `Item names can be at most ${MAX_ITEM_NAME_LENGTH} characters.`;
    }
    if (!PACKING_CATEGORIES.includes(category)) {
        return "Please choose a category.";
    }

    const isDuplicate = existingItems.some(
        (item) =>
            item.category === category &&
            item.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
        return `"${trimmedName}" is already in ${category}.`;
    }

    return "";
}
