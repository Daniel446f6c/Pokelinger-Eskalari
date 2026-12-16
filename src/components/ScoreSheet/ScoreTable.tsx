import { useState, useRef, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import { ROW_KEYS, type RowKey } from '../../types/game';
import ScoreInputModal from '../Input/ScoreInputModal';
import confetti from 'canvas-confetti';

const ScoreTable = () => {
    const { players, mode, updateScore, currentPlayerId } = useGame();
    const activeHeaderRef = useRef<HTMLTableCellElement | null>(null);

    useEffect(() => {
        activeHeaderRef.current?.scrollIntoView({
            behavior: 'smooth',
            inline: 'center',
            block: 'nearest'
        });
    }, [currentPlayerId]);

    const [editingCell, setEditingCell] = useState<{
        playerId: string,
        colIndex: number,
        rowKey: RowKey,
        playerName: string
    } | null>(null);

    const calculateColumnSum = (col: Record<RowKey, number | null>) => {
        return ROW_KEYS.reduce((sum, key) => sum + (col[key] || 0), 0);
    };

    const handleCellClick = (playerId: string, colIndex: number, rowKey: RowKey, val: number | null, playerName: string) => {
        if (playerId !== currentPlayerId) return;
        if (val !== null) return;
        setEditingCell({ playerId, colIndex, rowKey, playerName });
    };

    const triggerGrandeConfetti = () => {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(() => {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);

            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ['#FFD700', '#8A2BE2', '#FFFFFF']
            });
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ['#FFD700', '#8A2BE2', '#FFFFFF']
            });
        }, 250);
    };

    const handleInputConfirm = (val: number | null) => {
        if (editingCell) {
            if (val !== null) {
                updateScore(editingCell.playerId, editingCell.colIndex, editingCell.rowKey, val);
                if (editingCell.rowKey === 'G' && val > 0) {
                    triggerGrandeConfetti();
                }
            }
            setEditingCell(null);
        }
    };

    return (
        <div
            className="glass-panel score-table-panel"
            style={{
                overflowX: 'auto',
                overscrollBehaviorX: 'contain',
                WebkitOverflowScrolling: 'touch',
                padding: '1.25rem',
                margin: '1rem 0'
            }}
        >
            <table className="score-table" style={{ minWidth: '760px', tableLayout: 'fixed', width: '100%' }}>
                <thead>
                    <tr>
                        <th
                            className="score-label-col"
                            style={{
                                width: '58px',
                                minWidth: '58px',
                                maxWidth: '58px',
                                textAlign: 'center',
                                padding: '0.1rem',
                                fontSize: '1.25rem'
                            }}
                        >
                            🎲
                        </th>
                        {players.map(p => {
                            const isActive = p.id === currentPlayerId;
                            return (
                                <th
                                    key={p.id}
                                    ref={isActive ? activeHeaderRef : null}
                                    colSpan={mode === '3-fach' ? 3 : mode === '2-fach' ? 2 : 1}
                                    style={{
                                        padding: '1rem',
                                        background: isActive
                                            ? 'linear-gradient(180deg, hsla(270, 70%, 50%, 0.15) 0%, transparent 100%)'
                                            : 'transparent',
                                        borderBottom: isActive
                                            ? '2px solid var(--accent-color)'
                                            : '1px solid rgba(255,255,255,0.08)',
                                        color: isActive ? 'var(--accent-color)' : 'var(--gold)',
                                        fontSize: '1.1rem',
                                        fontWeight: 700,
                                        transition: 'all 0.3s ease',
                                        position: 'relative'
                                    }}
                                >
                                    {p.name}
                                    {isActive && (
                                        <span style={{
                                            display: 'block',
                                            fontSize: '0.7rem',
                                            fontWeight: 500,
                                            marginTop: '0.25rem',
                                            opacity: 0.8
                                        }}>
                                            Am Zug
                                        </span>
                                    )}
                                </th>
                            );
                        })}
                    </tr>
                    {(mode === '3-fach' || mode === '2-fach') && (
                        <tr>
                            <th></th>
                            {players.map((p, i) => {
                                const isActive = p.id === currentPlayerId;
                                return (
                                <th key={i} colSpan={mode === '3-fach' ? 3 : 2} style={{
                                    padding: 0,
                                    border: 'none',
                                    background: isActive ? 'hsla(var(--hue-accent), 75%, 60%, 0.06)' : 'transparent'
                                }}>
                                    <div style={{ display: 'flex' }}>
                                        {(mode === '3-fach' ? [1, 2, 3] : [1, 2]).map(mult => (
                                            <div key={mult} style={{
                                                flex: 1,
                                                color: 'var(--text-muted)',
                                                fontSize: '0.75rem',
                                                textAlign: 'center',
                                                padding: '0.5rem',
                                                background: mult === 3
                                                    ? 'rgba(255, 215, 0, 0.05)'
                                                    : mult === 2
                                                        ? mode === '2-fach' ? 'rgba(255, 215, 0, 0.05)' : 'rgba(255, 255, 255, 0.02)'
                                                        : 'transparent',
                                                fontWeight: 600
                                            }}>
                                                x{mult}
                                            </div>
                                        ))}
                                    </div>
                                </th>
                                );
                            })}
                        </tr>
                    )}
                </thead>
                <tbody>
                    {ROW_KEYS.map((key, rowIdx) => (
                        <tr
                            key={key}
                            className={key === 'S' ? 'score-section-divider' : undefined}
                            style={{
                                borderBottom: '1px solid rgba(255,255,255,0.04)',
                                background: rowIdx % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'transparent'
                            }}
                        >
                            <td
                                className="score-sticky-col score-row-label"
                                style={{
                                    padding: '0.75rem 0.5rem',
                                    fontWeight: 700,
                                    color: ['S', 'F', 'P', 'G'].includes(key) ? 'var(--gold)' : 'var(--accent-color)',
                                    fontSize: '0.9rem'
                                }}
                            >
                                {key}
                            </td>
                            {players.map(p => (
                                p.columns.map((col, colIdx) => {
                                    const val = col[key];
                                    const isActivePlayer = p.id === currentPlayerId;
                                    const isClickable = isActivePlayer && val === null;
                                    const isStrich = val === 0;
                                    const multiplierBg = mode === '3-fach'
                                        ? colIdx === 2
                                            ? 'rgba(255, 215, 0, 0.03)'
                                            : colIdx === 1
                                                ? 'rgba(255, 255, 255, 0.01)'
                                                : 'transparent'
                                        : mode === '2-fach'
                                            ? colIdx === 1
                                                ? 'rgba(255, 215, 0, 0.03)'
                                                : 'transparent'
                                            : 'transparent';

                                    return (
                                        <td
                                            key={`${p.id}-${colIdx}`}
                                            style={{
                                                padding: '0.3rem',
                                                textAlign: 'center',
                                                background: isActivePlayer
                                                    ? 'hsla(var(--hue-accent), 75%, 60%, 0.06)'
                                                    : multiplierBg
                                            }}
                                        >
                                            <button
                                                onClick={() => handleCellClick(p.id, colIdx, key, val, p.name)}
                                                disabled={!isClickable}
                                                style={{
                                                    width: '100%',
                                                    minHeight: '44px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    padding: '0.2rem',
                                                    textAlign: 'center',
                                                    background: isStrich
                                                        ? 'rgba(255,255,255,0.03)'
                                                        : val !== null
                                                            ? 'rgba(255,255,255,0.08)'
                                                            : isClickable
                                                                ? 'rgba(255,255,255,0.04)'
                                                                : 'transparent',
                                                    color: isStrich
                                                        ? 'var(--text-muted)'
                                                        : val !== null
                                                            ? 'white'
                                                            : 'rgba(255,255,255,0.2)',
                                                    border: isClickable
                                                        ? '1px dashed hsla(var(--hue-accent), 75%, 60%, 0.35)'
                                                        : '1px solid transparent',
                                                    fontSize: '1rem',
                                                    fontWeight: isStrich ? 500 : val !== null ? 600 : 400,
                                                    cursor: isClickable ? 'pointer' : 'default',
                                                    opacity: !isClickable && val === null ? 0.4 : 1,
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                {val !== null ? (
                                                    <span
                                                        key={val}
                                                        className="animate-score"
                                                        style={{
                                                            display: 'inline-block',
                                                            textDecoration: isStrich ? 'line-through' : 'none',
                                                            opacity: isStrich ? 0.7 : 1
                                                        }}
                                                    >
                                                        {val}
                                                    </span>
                                                ) : (
                                                    <span style={{ opacity: 0.3 }}>–</span>
                                                )}
                                            </button>
                                        </td>
                                    );
                                })
                            ))}
                        </tr>
                    ))}

                    {/* TOTAL ROW */}
                    <tr style={{
                        borderTop: '2px solid var(--accent-color)',
                        fontWeight: 700,
                        background: 'rgba(255,255,255,0.02)'
                    }}>
                        <td
                            title="Total (Spaltensumme)"
                            aria-label="Total"
                            style={{
                                padding: '1rem 0.25rem',
                                color: 'var(--text-muted)',
                                fontSize: '1.15rem',
                                fontWeight: 700,
                                textAlign: 'center'
                            }}
                        >
                            Σ
                        </td>
                        {players.map(p => (
                            p.columns.map((col, colIdx) => (
                                <td key={`total-${p.id}-${colIdx}`} style={{
                                    textAlign: 'center',
                                    padding: '1rem',
                                    color: 'var(--gold)',
                                    fontSize: '1.1rem'
                                }}>
                                    <span key={calculateColumnSum(col)} className="animate-score" style={{ display: 'inline-block' }}>
                                        {calculateColumnSum(col)}
                                    </span>
                                </td>
                            ))
                        ))}
                    </tr>

                    {/* GRAND TOTAL ROW FOR MULTIPLIER MODES */}
                    {(mode === '3-fach' || mode === '2-fach') && (
                        <tr style={{
                            background: 'linear-gradient(90deg, rgba(255,215,0,0.08) 0%, rgba(255,215,0,0.15) 50%, rgba(255,215,0,0.08) 100%)'
                        }}>
                            <td
                                title="Gesamt"
                                aria-label="Gesamt"
                                style={{
                                    padding: '1.25rem 0.25rem',
                                    color: 'var(--gold)',
                                    fontSize: '1.25rem',
                                    textAlign: 'center',
                                    textShadow: '0 0 10px hsla(42, 85%, 55%, 0.45)'
                                }}
                            >
                                ✦
                            </td>
                            {players.map(p => {
                                const grandTotal = p.columns.reduce((sum, col) => sum + calculateColumnSum(col), 0);
                                return (
                                    <td
                                        key={`grand-${p.id}`}
                                        colSpan={mode === '3-fach' ? 3 : 2}
                                        style={{
                                            textAlign: 'center',
                                            padding: '1.25rem',
                                            fontSize: '1.5rem',
                                            fontWeight: 800,
                                            color: 'var(--gold)',
                                            textShadow: '0 0 20px hsla(42, 85%, 55%, 0.4)'
                                        }}
                                    >
                                        <span key={grandTotal} className="animate-score" style={{ display: 'inline-block' }}>
                                            {grandTotal}
                                        </span>
                                    </td>
                                );
                            })}
                        </tr>
                    )}
                </tbody>
            </table>

            {editingCell && (
                <ScoreInputModal
                    isOpen={!!editingCell}
                    onClose={() => setEditingCell(null)}
                    onConfirm={handleInputConfirm}
                    rowKey={editingCell.rowKey}
                    playerName={editingCell.playerName}
                    multiplier={(mode === '3-fach' || mode === '2-fach') ? editingCell.colIndex + 1 : 1}
                />
            )}
        </div>
    );
};

export default ScoreTable;
