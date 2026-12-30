import type { ReactNode } from 'react';
import { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { type GameMode, type GameContextType, type GameState, type Player, type RowKey, ROW_KEYS } from '../types/game';

const STORAGE_KEY = 'pokelinger-eskalari-active-game';

const loadSavedGame = (): GameState | null => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<GameState>;
        if (
            typeof parsed.isGameStarted !== 'boolean' ||
            !Array.isArray(parsed.players) ||
            typeof parsed.currentTurnPlayerIndex !== 'number' ||
            (parsed.mode !== 'classic' && parsed.mode !== '2-fach' && parsed.mode !== '3-fach')
        ) {
            return null;
        }
        return {
            players: parsed.players,
            mode: parsed.mode,
            isGameStarted: parsed.isGameStarted,
            currentTurnPlayerIndex: parsed.currentTurnPlayerIndex,
            scoreSubmitted: Boolean(parsed.scoreSubmitted)
        };
    } catch {
        return null;
    }
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
};

interface GameProviderProps {
    children: ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
    const [initialState] = useState<GameState | null>(() => loadSavedGame());
    const [players, setPlayers] = useState<Player[]>(() => initialState?.players ?? []);
    const [mode, setMode] = useState<GameMode>(() => initialState?.mode ?? 'classic');
    const [isGameStarted, setIsGameStarted] = useState(() => initialState?.isGameStarted ?? false);
    const [currentTurnPlayerIndex, setCurrentTurnPlayerIndex] = useState(() => initialState?.currentTurnPlayerIndex ?? 0);
    const [scoreSubmitted, setScoreSubmitted] = useState(() => initialState?.scoreSubmitted ?? false);
    const scoreSubmittedRef = useRef(scoreSubmitted);

    // Persist active game to localStorage so accidental refreshes never lose progress
    useEffect(() => {
        try {
            if (isGameStarted && players.length > 0) {
                const stateToSave: GameState = {
                    players,
                    mode,
                    isGameStarted,
                    currentTurnPlayerIndex,
                    scoreSubmitted: scoreSubmitted || scoreSubmittedRef.current
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
            } else {
                localStorage.removeItem(STORAGE_KEY);
            }
        } catch {
            // Ignore storage quota / private-mode errors
        }
    }, [players, mode, isGameStarted, currentTurnPlayerIndex, scoreSubmitted]);

    const startGame = (playerNames: string[], selectedMode: GameMode) => {
        const numCols = selectedMode === '3-fach' ? 3 : selectedMode === '2-fach' ? 2 : 1;

        const newPlayers: Player[] = playerNames.map((name, index) => {
            const columns = Array(numCols).fill(null).map(() => {
                const col: any = {};
                ROW_KEYS.forEach(key => col[key] = null);
                return col;
            });

            return {
                id: `player-${index}-${Date.now()}`,
                name,
                columns
            };
        });

        scoreSubmittedRef.current = false;
        setScoreSubmitted(false);
        setPlayers(newPlayers);
        setMode(selectedMode);
        setIsGameStarted(true);
        setCurrentTurnPlayerIndex(0);
    };

    const updateScore = (playerId: string, colIndex: number, rowKey: RowKey, value: number | null) => {
        setPlayers(prev => prev.map(p => {
            if (p.id !== playerId) return p;

            const newCols = [...p.columns];
            newCols[colIndex] = { ...newCols[colIndex], [rowKey]: value };
            return { ...p, columns: newCols };
        }));

        // Advance turn
        setCurrentTurnPlayerIndex(prev => (prev + 1) % players.length);
    };

    const markScoreSubmitted = useCallback(() => {
        scoreSubmittedRef.current = true;
        setScoreSubmitted(true);
        try {
            if (isGameStarted && players.length > 0) {
                const stateToSave: GameState = {
                    players,
                    mode,
                    isGameStarted,
                    currentTurnPlayerIndex,
                    scoreSubmitted: true
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
            }
        } catch {
            // Ignore storage quota / private-mode errors
        }
    }, [players, mode, isGameStarted, currentTurnPlayerIndex]);

    const resetGame = () => {
        scoreSubmittedRef.current = false;
        setScoreSubmitted(false);
        setIsGameStarted(false);
        setPlayers([]);
        setCurrentTurnPlayerIndex(0);
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            // Ignore storage errors
        }
    };

    const currentPlayerId = players[currentTurnPlayerIndex]?.id || null;

    // Check if all cells are filled
    const isGameComplete = useMemo(() => {
        if (players.length === 0) return false;

        return players.every(player =>
            player.columns.every(column =>
                ROW_KEYS.every(key => column[key] !== null)
            )
        );
    }, [players]);

    // Warn before closing/refreshing tab while a game is actively in progress
    useEffect(() => {
        if (!isGameStarted || isGameComplete) return;

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = '';
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isGameStarted, isGameComplete]);

    // Calculate player total
    const calculatePlayerTotal = useCallback((player: Player): number => {
        return player.columns.reduce((total, column) => {
            return total + ROW_KEYS.reduce((colSum, key) => colSum + (column[key] || 0), 0);
        }, 0);
    }, []);

    // Get the winner (player with highest total)
    const getWinner = useCallback((): { player: Player; total: number } | null => {
        if (players.length === 0) return null;

        let winner: Player | null = null;
        let highestTotal = -Infinity;

        for (const player of players) {
            const total = calculatePlayerTotal(player);
            if (total > highestTotal) {
                highestTotal = total;
                winner = player;
            }
        }

        return winner ? { player: winner, total: highestTotal } : null;
    }, [players, calculatePlayerTotal]);

    return (
        <GameContext.Provider value={{
            players,
            mode,
            isGameStarted,
            currentTurnPlayerIndex,
            scoreSubmitted,
            currentPlayerId,
            startGame,
            updateScore,
            resetGame,
            markScoreSubmitted,
            isGameComplete,
            getWinner,
            calculatePlayerTotal
        }}>
            {children}
        </GameContext.Provider>
    );
};
