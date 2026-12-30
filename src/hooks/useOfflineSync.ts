import { useEffect, useCallback } from 'react';
import { ref, push } from 'firebase/database';
import { db, ensureAppCheck } from '../utils/firebase';
import { useToast } from './useToast';
import { useNetworkStatus } from './useNetworkStatus';
import type { GameMode } from '../types/game';

export const PENDING_SCORES_KEY = 'pokelinger_pending_scores';
let isSyncing = false;

export interface PendingScore {
    id: string;
    username: string;
    score: number;
    mode: GameMode;
    timestamp: number;
}

const readPendingScores = (): PendingScore[] => {
    try {
        const stored = localStorage.getItem(PENDING_SCORES_KEY);
        if (!stored) return [];
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.error("Error reading pending scores from localStorage", e);
        return [];
    }
};

const removePendingScoreById = (id: string) => {
    try {
        const remaining = readPendingScores().filter((item) => item.id !== id);
        if (remaining.length > 0) {
            localStorage.setItem(PENDING_SCORES_KEY, JSON.stringify(remaining));
        } else {
            localStorage.removeItem(PENDING_SCORES_KEY);
        }
    } catch (e) {
        console.error("Error updating pending scores in localStorage", e);
    }
};

export const useOfflineSync = () => {
    const isOnline = useNetworkStatus();
    const { showToast } = useToast();

    const syncPendingScores = useCallback(async () => {
        if (isSyncing) return;

        const pendingScores = readPendingScores();
        if (pendingScores.length === 0) return;

        isSyncing = true;

        try {
            let successCount = 0;

            for (const item of pendingScores) {
                try {
                    await ensureAppCheck();
                    const path = item.mode === 'classic' ? 'leaderboard/classic' : item.mode === '2-fach' ? 'leaderboard/2-fach' : 'leaderboard/3-fach';
                    const newScoreRef = ref(db, path);
                    await push(newScoreRef, {
                        username: item.username,
                        score: item.score,
                        timestamp: item.timestamp
                    });
                    removePendingScoreById(item.id);
                    successCount++;
                } catch (err) {
                    console.error("Failed to sync score", item, err);
                }
            }

            if (successCount > 0) {
                showToast('Offline-Einträge erfolgreich synchronisiert!', 'success');
            }
        } finally {
            isSyncing = false;
        }
    }, [showToast]);

    useEffect(() => {
        if (isOnline) {
            syncPendingScores();
        }
    }, [isOnline, syncPendingScores]);
};
