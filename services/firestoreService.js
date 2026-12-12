// Generic Cloud Firestore helpers used by the Redux async thunks.
// Every function turns Firebase errors into a message that is safe to
// show to the user, so screens never have to deal with raw error codes.

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
} from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";

const REQUEST_TIMEOUT_MS = 10000;

const ERROR_MESSAGES = {
    "permission-denied": "You don't have permission to do that.",
    unavailable: "Can't reach the database. Check your internet connection.",
    "deadline-exceeded": "The database took too long to respond. Please try again.",
    "not-found": "That item no longer exists. Pull down to refresh.",
    "resource-exhausted": "Too many requests right now. Please try again later.",
};

function toFriendlyError(error, action) {
    console.warn(`Firestore ${action} failed:`, error?.code || error?.message);

    if (error?.isTimeout) {
        return new Error(error.message);
    }

    return new Error(
        ERROR_MESSAGES[error?.code] || `Something went wrong while trying to ${action}.`
    );
}

// Firestore writes wait for the server forever while offline, so give
// every request a time limit and report it to the user instead.
function withTimeout(promise) {
    let timeoutId;

    const timeout = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
            const error = new Error(
                "The database didn't respond in time. Check your connection and try again."
            );
            error.isTimeout = true;
            reject(error);
        }, REQUEST_TIMEOUT_MS);
    });

    return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

// Returns every document in a collection as { id, ...fields }.
export async function fetchCollection(collectionName) {
    try {
        const snapshot = await withTimeout(getDocs(collection(db, collectionName)));
        return snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
    } catch (error) {
        throw toFriendlyError(error, `load ${collectionName}`);
    }
}

// Adds a document with an auto-generated id and returns { id, ...data }.
export async function addToCollection(collectionName, data) {
    try {
        const reference = await withTimeout(addDoc(collection(db, collectionName), data));
        return { id: reference.id, ...data };
    } catch (error) {
        throw toFriendlyError(error, "save your changes");
    }
}

// Updates some fields of an existing document.
export async function updateInCollection(collectionName, id, changes) {
    try {
        await withTimeout(updateDoc(doc(db, collectionName, id), changes));
    } catch (error) {
        throw toFriendlyError(error, "save your changes");
    }
}

// Deletes a document.
export async function deleteFromCollection(collectionName, id) {
    try {
        await withTimeout(deleteDoc(doc(db, collectionName, id)));
    } catch (error) {
        throw toFriendlyError(error, "delete this item");
    }
}
