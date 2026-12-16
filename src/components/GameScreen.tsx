import { useGame } from '../context/GameContext';
import ScoreTable from './ScoreSheet/ScoreTable';
import VictoryScreen from './VictoryScreen';

const GameScreen = () => {
    const { resetGame, mode, isGameComplete, players, currentPlayerId } = useGame();
    const activePlayer = players.find(p => p.id === currentPlayerId);

    const handleNewGame = () => {
        if (confirm('Spiel wirklich beenden?')) {
            resetGame();
        }
    };

    // Show victory screen when game is complete
    if (isGameComplete) {
        return <VictoryScreen />;
    }

    return (
        <div style={{ maxWidth: '100%', width: '100%' }}>
            <header className="game-header" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                paddingBottom: '1.5rem',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                position: 'relative'
            }}>
                {/* Decorative gradient line */}
                <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, hsl(270, 70%, 55%), hsl(42, 85%, 55%), transparent)',
                    opacity: 0.6
                }} />

                <div style={{ textAlign: 'left', minWidth: 0 }}>
                    <h2 className="game-header-title" style={{
                        margin: 0,
                        fontSize: '1.8rem',
                        fontWeight: 700,
                        background: 'linear-gradient(135deg, hsl(42, 85%, 55%) 0%, hsl(57, 90%, 65%) 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                    }}>
                        Pokelinger Eskalari
                    </h2>
                    <span style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginTop: '0.25rem'
                    }}>
                        <span style={{
                            display: 'inline-block',
                            padding: '0.2rem 0.6rem',
                            background: 'rgba(255,255,255,0.08)',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            {mode === 'classic' ? 'Klassisch' : mode === '2-fach' ? '2-Fach' : '3-Fach'}
                        </span>
                        {mode === '3-fach' && <span style={{ opacity: 0.7 }}>x1, x2, x3</span>}
                        {mode === '2-fach' && <span style={{ opacity: 0.7 }}>x1, x2</span>}
                    </span>
                </div>

                <button
                    onClick={handleNewGame}
                    className="btn-ghost"
                    style={{
                        padding: '0.6rem 1.2rem',
                        fontSize: '0.9rem',
                        flexShrink: 0,
                        whiteSpace: 'nowrap'
                    }}
                >
                    🏠 Neues Spiel
                </button>
            </header>

            {activePlayer && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.75rem',
                    fontSize: '0.9rem'
                }}>
                    <span style={{ color: 'var(--text-muted)' }}>Am Zug:</span>
                    <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '999px',
                        background: 'hsla(var(--hue-accent), 75%, 60%, 0.18)',
                        border: '1px solid hsla(var(--hue-accent), 75%, 60%, 0.4)',
                        color: 'white',
                        fontWeight: 600
                    }}>
                        {activePlayer.name}
                    </span>
                </div>
            )}

            <ScoreTable />

            <div style={{
                marginTop: '2rem',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
            }}>
                <span style={{ opacity: 0.6 }}>💡</span>
                Klicke auf eine Zelle um Punkte einzutragen
            </div>
        </div>
    );
};

export default GameScreen;
